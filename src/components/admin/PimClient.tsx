"use client";

import Link from "next/link";
import React, { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { CATEGORY_LABELS, formatVnd } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";
import { COMPONENT_GROUPS, isShopCategory } from "@/lib/shop";

interface ProductRow {
  id: string;
  sku: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: string;
  subcategory?: string | null;
  priceVnd: number;
  costVnd: number;
  unit: string;
  status: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  galleryJson?: string;
  fulfillmentJson?: string;
  stockQty: number;
  minStockQty: number;
  featured: boolean;
}

type InventoryOption = { sku: string; name: string; unit: string; quantity: number; unitCostVnd: number };
export function PimClient({ initialProducts, inventory }: { initialProducts: ProductRow[]; inventory: InventoryOption[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [query, search] = useState("");
  const [group, filter] = useState("");
  const [state, select] = useState("");
  const [editing, edit] = useState<ProductRow|null>(null);
  const [error, report] = useState("");
  const [busy, wait] = useState(false);
  const states = {"":"Tất cả",PUBLISHED:"Đã đăng",DRAFT:"Bản nháp",ARCHIVED:"Lưu trữ"};
  const visible = products.filter(p => (!group || p.category===group) && (!state || p.status===state)
    && normalizeSearch([p.sku,p.name,CATEGORY_LABELS[p.category],p.summary].join(" ")).includes(normalizeSearch(query.trim())));
  const field = "w-full min-w-0 rounded border border-outline-strong bg-surface p-2 text-body-sm";
  let terms: Record<string,unknown> = {};
  try { terms = JSON.parse(editing?.fulfillmentJson || "{}") ?? {}; } catch { /* server checks invalid JSON */ }
  function clearFilters(){ search(""); filter(""); select(""); }
  async function save(e: React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if (!editing || busy) return;
    const form=new FormData(e.currentTarget);
    const changes:Record<string,unknown>={id:editing.id};
    for(const [key,value] of form.entries()){
      if(key==="leadTime" || key==="warrantyScope"){
        if(value!==(terms[key]??"")) changes[key]=value;
        continue;
      }
      const old=key==="subcategory"?(editing.subcategory||""):editing[key as keyof ProductRow];
      const next=typeof old==="number"?Number(value):value;
      if(next!==old)changes[key]=next;
    }
    if(form.has("featured")!==editing.featured) changes.featured=form.has("featured");
    if(Object.keys(changes).length===1){edit(null);return;}
    wait(true); report("");
    try {
      const res=await fetch("/api/products",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(changes)});
      const data=await res.json();
      if(!res.ok){report(data.error || "Không thể lưu sản phẩm.");return;}
      setProducts(rows=>rows.map(p=>p.id===data.id?data:p));
      setUploadNotice("Đã cập nhật "+data.sku);
      edit(null);
    } catch {report("Không thể lưu. Vui lòng kiểm tra kết nối.");}
    finally {wait(false);}
  }
  const [stock,setStock] = useState("0");
  const [showForm, setShowForm] = useState(false);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("STEM_KIT");
  const [subcategory, setSubcategory] = useState("");
  const [priceVnd, setPriceVnd] = useState("3500000");
  const [costVnd, setCostVnd] = useState("1900000");
  const [summary, setSummary] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [mediaProduct, setMediaProduct] = useState<ProductRow | null>(null);
  const [videoInput, setVideoInput] = useState("");

  const uploadImageFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setUploadNotice(data.error || "Không thể tải ảnh lên.");
      return null;
    }
    return data.url as string;
  };

  const handleRowImageUpload = async (product: ProductRow, file: File | undefined) => {
    if (!file) return;
    setUploadingId(product.id);
    setUploadNotice(null);
    try {
      const uploadedUrl = await uploadImageFile(file);
      if (!uploadedUrl) return;
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id, imageUrl: uploadedUrl }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((x) => (x.id === product.id ? { ...x, imageUrl: uploadedUrl } : x))
        );
        setUploadNotice(`Đã cập nhật hình ảnh cho ${product.sku}.`);
      }
    } finally {
      setUploadingId(null);
    }
  };

  const handleFormImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingId("new");
    setUploadNotice(null);
    try {
      const uploadedUrl = await uploadImageFile(file);
      if (uploadedUrl) setImageUrl(uploadedUrl);
    } finally {
      setUploadingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku,
        name,
        category,
        subcategory: category === "COMPONENT" ? subcategory || null : null,
        unit: category === "COMPONENT" ? inventory.find(item=>item.sku===sku)?.unit || "Cái" : undefined,
        stockQty: category === "COMPONENT" ? Number(stock) : 0,
        priceVnd: Number(priceVnd),
        costVnd: Number(costVnd),
        summary,
        imageUrl: imageUrl || null,
        status: "DRAFT",
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setProducts((prev) => [created, ...prev]);
      clearFilters();
      setShowForm(false);
      setSku("");
      setName("");
      setSummary("");
      setImageUrl("");
      setStock("0"); setPriceVnd(""); setCostVnd(""); setSubcategory("");
    } else {
      setUploadNotice((await res.json().catch(()=>null))?.error || "Không thể tạo bản nháp. Hãy kiểm tra lại mã SKU.");
    }
  };

  const toggleStatus = async (p: ProductRow) => {
    const next = p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    if(!confirm((next==="DRAFT"?"Gỡ khỏi website":"Đăng lên website")+" — "+p.name+"?"))return;
    const res = await fetch("/api/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, status: next }),
    });
    if (res.ok) {
      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: next } : x)));
    } else { const data = await res.json(); setUploadNotice(data.error || "Không thể đổi trạng thái"); }
  };

  const handleAddGalleryAngle = async (p: ProductRow, file: File | undefined) => {
    if (!file) return;
    setUploadingId(`gal-${p.id}`);
    try {
      const uploadedUrl = await uploadImageFile(file);
      if (!uploadedUrl) return;
      let currentGallery: { url: string; caption: string }[] = [];
      try {
        currentGallery = JSON.parse(p.galleryJson || "[]");
      } catch {}
      const nextGallery = [
        ...currentGallery,
        { url: uploadedUrl, caption: `Góc chụp thực tế #${currentGallery.length + 1} — ${p.name}` },
      ];
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id, galleryJson: nextGallery }),
      });
      if (res.ok) {
        const updated = { ...p, galleryJson: JSON.stringify(nextGallery) };
        setProducts((prev) => prev.map((x) => (x.id === p.id ? updated : x)));
        setMediaProduct(updated);
        setUploadNotice(`Đã thêm góc ảnh mới cho ${p.sku} (tổng ${nextGallery.length} góc).`);
      }
    } finally {
      setUploadingId(null);
    }
  };

  const handleSaveVideoUrl = async (p: ProductRow, urlToSave: string) => {
    const res = await fetch("/api/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, videoUrl: urlToSave.trim() || null }),
    });
    if (res.ok) {
      const updated = { ...p, videoUrl: urlToSave.trim() || null };
      setProducts((prev) => prev.map((x) => (x.id === p.id ? updated : x)));
      setMediaProduct(updated);
      setUploadNotice(`Đã cập nhật video sử dụng cho ${p.sku}.`);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(states).map(([key,label])=><button key={key} aria-pressed={state===key} onClick={()=>select(key)}
          className="text-left rounded-lg bg-surface border border-outline p-4 aria-pressed:border-primary aria-pressed:text-primary">
          {label}<strong className="block text-2xl">{products.filter(p=>!key||p.status===key).length}</strong>
        </button>)}
      </div>
      <div className="grid gap-3 md:grid-cols-[2fr_1fr_auto] items-center">
        <input className={field} type="search" placeholder="Tìm tên, mã SKU, mô tả…" aria-label="Tìm sản phẩm" value={query} onChange={e=>search(e.target.value)}/>
        <select className={field} value={group} aria-label="Lọc danh mục" onChange={e=>filter(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {Object.entries(CATEGORY_LABELS).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select>
        <button className="text-primary" onClick={clearFilters}>Xóa bộ lọc</button>
      </div>
      <p role="status">{visible.length} sản phẩm phù hợp</p>
      {editing&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={e=>busy?e.preventDefault():edit(null)}
        className="m-auto w-[94vw] max-w-2xl rounded-xl p-6 bg-surface text-on-surface backdrop:bg-black/50">
        <form onSubmit={save}>
          <fieldset disabled={busy} className="grid sm:grid-cols-2 gap-4 text-body-sm">
            <legend className="text-title-lg mb-4">Chỉnh sửa · {editing.sku}</legend>
            <label className="sm:col-span-2">Tên sản phẩm<input name="name" className={field} required defaultValue={editing.name}/></label>
            <label>Danh mục<select name="category" className={field} defaultValue={editing.category}>
              {Object.entries(CATEGORY_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}
            </select></label>
            <label>Nhóm linh kiện<select name="subcategory" className={field} defaultValue={editing.subcategory||""}>
              <option value="">— Không áp dụng —</option>
              {COMPONENT_GROUPS.map(g=><option key={g.key} value={g.key}>{g.label}</option>)}
            </select></label>
            <label>Trạng thái<select name="status" className={field} defaultValue={editing.status}>
              {Object.entries(states).slice(1).map(([k,v])=><option key={k} value={k}>{v}</option>)}
            </select></label>
            <label className="sm:col-span-2">Tóm tắt<textarea name="summary" required className={field} defaultValue={editing.summary}/></label>
            <label className="sm:col-span-2">Mô tả chi tiết<textarea rows={4} name="description" className={field} defaultValue={editing.description}/></label>
            {Object.entries({leadTime:"Thời gian giao hàng",warrantyScope:"Phạm vi bảo hành"}).map(([key,label])=>
              <label key={key}>{label}<input className={field} name={key} maxLength={1000} defaultValue={String(terms[key]??"")}/></label>)}
            {Object.entries({priceVnd:isShopCategory(editing.category)?"Giá bán công khai (đ)":"Giá nội bộ (đ)",costVnd:"Giá vốn (đ)",stockQty:"Tồn kho",minStockQty:"Ngưỡng tồn tối thiểu"}).map(([k,v])=>
              <label key={k}>{v}<input name={k} required type="number" min="0" max="2147483647" className={field} defaultValue={String(editing[k as keyof ProductRow])}/></label>)}
            <label>Đơn vị tính<input required name="unit" className={field} defaultValue={editing.unit}/></label>
            <label className="self-center"><input type="checkbox" name="featured" value={String(editing.featured)} defaultChecked={editing.featured}/> Sản phẩm nổi bật</label>
            {error&&<p role="alert" className="text-error sm:col-span-2">{error}</p>}
            <button type="button" onClick={()=>edit(null)}>Hủy</button>
            <button className="bg-primary text-on-primary rounded p-3">{busy?"Đang lưu…":"Lưu thay đổi"}</button>
          </fieldset>
        </form>
      </dialog>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {uploadNotice ? (
          <span className="text-label-md text-primary font-medium">{uploadNotice}</span>
        ) : (
          <span className="text-label-md text-on-surface-muted">
            Nhấn &ldquo;Đổi ảnh&rdquo; trên từng dòng để tải ảnh chụp sản phẩm thật (JPG, PNG, WEBP ≤ 5MB).
          </span>
        )}
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-medium"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-title-sm">add</span>
          {showForm ? "Đóng biểu mẫu" : "Thêm sản phẩm mới"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface border border-outline rounded-md p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="sm:col-span-3 text-body-sm">
            Tạo bản nháp từ kho linh kiện
            <select value={inventory.some(i=>i.sku===sku) ? sku : ""} className="block mt-2 w-full rounded border border-outline-strong min-h-11"
              onChange={event=>{
                const item=inventory.find(i=>i.sku===event.target.value);
                if(!item)return;
                setCategory("COMPONENT"); setSubcategory(""); setSku(item.sku); setName(item.name);
                setPriceVnd(""); setCostVnd(String(item.unitCostVnd)); setStock("0"); setImageUrl(""); setSummary("");
              }}>
              <option value="" disabled>Chọn mã chưa có trong danh mục sản phẩm</option>
              {inventory.filter(i=>!products.some(p=>p.sku===i.sku)).map(i=>
                <option key={i.sku} value={i.sku}>{i.sku} · {i.name} · Kho có {i.quantity} {i.unit}</option>
              )}
            </select>
            Kiểm tra giá vốn, nhập giá bán và số lượng dành cho website. Kho và website chưa tự đồng bộ tồn kho.
          </label>
          <input required placeholder="Mã SKU (vd: SML-KIT-09) *" value={sku} onChange={(e) => setSku(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm font-mono" />
          <input required placeholder="Tên sản phẩm *" value={name} onChange={(e) => setName(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm" />
          <select value={category} onChange={(e) => {setCategory(e.target.value);setPriceVnd("");setCostVnd("");setStock("0");setSubcategory("")}} className="rounded border border-outline-strong px-3 py-2 text-body-sm">
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {category === "COMPONENT" && (
            <select aria-label="Nhóm linh kiện" value={subcategory} onChange={(e) => setSubcategory(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm">
              <option value="">Chọn nhóm linh kiện…</option>
              {COMPONENT_GROUPS.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
            </select>
          )}
          {category==="COMPONENT" && <label>Số lượng dành cho website
            <input className="block rounded border border-outline-strong w-full px-3 py-2" required type="number" min="0" max={inventory.find(i=>i.sku===sku)?.quantity} value={stock} onChange={e=>setStock(e.target.value)}/>
          </label>}
          <input required type="number" min={category==="COMPONENT"?1:0} aria-label={isShopCategory(category) ? "Giá bán công khai (VND)" : "Giá niêm yết nội bộ (VND)"} placeholder={isShopCategory(category) ? "Giá bán công khai (VND)" : "Giá niêm yết nội bộ (VND)"} value={priceVnd} onChange={(e) => setPriceVnd(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm font-mono" />
          <input required type="number" placeholder="Giá vốn ước tính (VND)" value={costVnd} onChange={(e) => setCostVnd(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm font-mono" />
          <label className="flex items-center gap-2 rounded border border-outline-strong px-3 py-1.5 text-body-sm cursor-pointer bg-surface-canvas hover:bg-surface-subtle">
            <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-md">upload</span>
            <span className="truncate">
              {uploadingId === "new" ? "Đang tải ảnh..." : imageUrl ? `Đã tải: ${imageUrl}` : "Tải ảnh sản phẩm thật"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFormImageUpload(e.target.files?.[0])}
            />
          </label>
          <div className="sm:col-span-3 flex gap-2">
            <input required placeholder="Mô tả ngắn *" value={summary} onChange={(e) => setSummary(e.target.value)} className="flex-1 rounded border border-outline-strong px-3 py-2 text-body-sm" />
            <button type="submit" className="px-5 py-2 rounded bg-primary text-on-primary text-label-md font-medium">Lưu sản phẩm</button>
          </div>
        </form>
      )}

      {mediaProduct && (
        <div className="bg-surface border-2 border-primary rounded-md p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-outline pb-3">
            <div>
              <span className="font-mono text-mono-sm text-primary">{mediaProduct.sku}</span>
              <h3 className="font-title text-title-md text-on-surface">
                Quản lý Ảnh Nhiều Góc &amp; Video Sử dụng — {mediaProduct.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setMediaProduct(null)}
              className="px-3 py-1 rounded border border-outline text-label-md hover:bg-surface-subtle"
            >
              Đóng
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary text-label-md font-medium cursor-pointer">
              <span aria-hidden="true" className="material-symbols-outlined text-title-sm">add_a_photo</span>
              {uploadingId === `gal-${mediaProduct.id}` ? "Đang tải..." : "+ Thêm ảnh góc chụp mới"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleAddGalleryAngle(mediaProduct, e.target.files?.[0])}
              />
            </label>

            <div className="flex-1 min-w-[260px] flex gap-2">
              <input
                value={videoInput}
                onChange={(e) => setVideoInput(e.target.value)}
                placeholder="Dán link YouTube hoặc tải tệp video MP4/WEBM vận hành..."
                className="flex-1 rounded border border-outline-strong px-3 py-1.5 text-body-sm"
              />
              <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-outline-strong bg-surface-canvas text-label-sm cursor-pointer whitespace-nowrap">
                <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-sm">videocam</span>
                Tải MP4
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploadingId(`vid-${mediaProduct.id}`);
                    const url = await uploadImageFile(f);
                    setUploadingId(null);
                    if (url) {
                      setVideoInput(url);
                      await handleSaveVideoUrl(mediaProduct, url);
                    }
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => handleSaveVideoUrl(mediaProduct, videoInput)}
                className="px-3.5 py-1.5 rounded bg-primary-container text-primary font-medium text-label-md whitespace-nowrap"
              >
                Lưu video
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Ảnh sản phẩm</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Tên sản phẩm</th>
                <th className="px-4 py-3">Danh mục</th>
                <th className="px-4 py-3 text-right">Giá bán nội bộ</th>
                <th className="px-4 py-3 text-right">Tồn kho</th>
                <th className="px-4 py-3">Website</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {visible.map((p) => (
                <tr key={p.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-2.5">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-12 h-9 shrink-0 object-cover rounded border border-outline bg-surface-subtle"
                        />
                      ) : (
                        <div className="w-12 h-9 shrink-0 rounded border border-outline bg-surface-subtle flex items-center justify-center text-on-surface-muted text-label-sm">
                          Chưa có
                        </div>
                      )}
                      <label className="text-label-sm text-primary hover:underline cursor-pointer">
                        {uploadingId === p.id ? "Đang tải..." : "Đổi ảnh"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          disabled={uploadingId === p.id}
                          onChange={(e) => handleRowImageUpload(p, e.target.files?.[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMediaProduct(p);
                          setVideoInput(p.videoUrl || "");
                        }}
                        className="text-label-sm text-on-surface-subtle hover:text-primary hover:underline"
                      >
                        Góc chụp/Video
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{p.sku}</td>
                  <td className="px-4 py-3 font-medium text-on-surface">{p.name}</td>
                  <td className="px-4 py-3 text-on-surface-subtle">{CATEGORY_LABELS[p.category] || p.category}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVnd(p.priceVnd)}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    <span className={p.stockQty < p.minStockQty ? "text-error font-semibold" : "text-on-surface"}>
                      {p.stockQty} {p.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button type="button" onClick={() => toggleStatus(p)} title="Nhấn để chuyển Xuất bản / Nháp">
                      <StatusBadge status={p.status} />
                    </button>
                    <button className="block mt-2 text-primary font-semibold" onClick={()=>{report("");edit(p)}}>Chỉnh sửa</button>
                    <Link href={`/admin/preview/${p.id}?type=product`} className="block text-primary underline mt-2">Xem trước nội dung</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
