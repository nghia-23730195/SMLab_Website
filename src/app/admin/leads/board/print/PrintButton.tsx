"use client";
export default function PrintButton(){
  return <button className="min-h-11 bg-primary text-white rounded-lg px-4" onClick={()=>window.print()}>In hoặc lưu PDF</button>;
}
