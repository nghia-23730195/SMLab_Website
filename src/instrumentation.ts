export async function register(){
  if(process.env.NEXT_RUNTIME==="nodejs"){
    const {channel}=await import("node:diagnostics_channel")
    const incoming=channel("http.server.request.start")
    incoming.subscribe((event)=>{
      const {request}=event as {request:import("node:http").IncomingMessage}
      request.headers["x-smlab-peer"]=request.socket.remoteAddress || ""
    })

    // Bổ sung cột mới cho cửa hàng (linh kiện, đơn hàng web) nếu cơ sở dữ liệu chưa chạy "npm run db:push".
    try{
      const {ensureShopColumns}=await import("./lib/shop-server")
      await ensureShopColumns()
    }catch(error){
      console.error("Không bổ sung được cột cửa hàng. Hãy chạy: npm run db:push",error instanceof Error?error.message:error)
    }

    // Nhắc việc SLA tự động khi chạy một máy chủ (next start).
    // Đặt LEAD_SLA_SWEEP_MINUTES=15 để bật. Khi chạy nhiều máy chủ, tắt biến này
    // và gọi /api/cron/lead-sla từ một bộ lập lịch duy nhất để tránh gửi trùng.
    const minutes=Number(process.env.LEAD_SLA_SWEEP_MINUTES||0)
    if(minutes>=5&&process.env.NODE_ENV==="production"&&process.env.NEXT_PUBLIC_DEMO_READONLY!=="1"){
      let running=false
      const sweep=async()=>{
        if(running)return
        running=true
        try{
          const {sweepOverdueLeadReminders}=await import("./lib/lead-sla-server")
          await sweepOverdueLeadReminders()
        }catch(error){
          console.warn("Lead SLA sweep failed",error instanceof Error?error.message:error)
        }finally{running=false}
      }
      setTimeout(sweep,60_000)
      setInterval(sweep,minutes*60_000).unref?.()
    }
  }
}
