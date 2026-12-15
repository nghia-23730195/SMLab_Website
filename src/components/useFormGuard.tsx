"use client"
import {useRef,useEffect} from "react"

export function useFormGuard(){
  const trap=useRef<HTMLInputElement>(null)
  const ticket=useRef("")
  useEffect(()=>{
    let active=true
    async function load(){
      try{
        const res=await fetch("/api/form-ticket",{cache:"no-store"})
        if(res.ok){
          const data=await res.json()
          if(active)ticket.current=data.ticket
        }
      }catch{}
    }
    void load()
    const retry=window.setTimeout(()=>{if(!ticket.current)void load()},5000)
    return ()=>{active=false;window.clearTimeout(retry)}
  },[])
  return {
    field:<div aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}>
      <label>Để trống ô này<input ref={trap} name="website_url" tabIndex={-1} autoComplete="off"/></label>
    </div>,
    headers:()=>({"x-form-ticket":ticket.current,"x-form-trap":trap.current?.value?"filled":"empty"})
  }
}
