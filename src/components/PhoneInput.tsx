"use client";

import {useId, useRef, useState, useLayoutEffect, type ComponentProps} from "react";
import {vietnamPhone, zaloPhone} from "@/lib/vietnam-phone";

type Props = Omit<ComponentProps<"input">,"ref"|"type"|"required"|"minLength"|"pattern"> & {zalo?:boolean};

export function PhoneInput({zalo=false,name="phone",onChange,onBlur,...props}:Props) {
  const input = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [error,setError] = useState("");
  const schema = zalo ? zaloPhone : vietnamPhone;

  function validate(el:HTMLInputElement, show:boolean) {
    const result = schema.safeParse(el.value);
    const message = result.success ? "" : result.error.issues[0].message;
    el.setCustomValidity(message);
    if (show || !message) setError(message);
  }

  useLayoutEffect(()=>{
    const el=input.current;
    if (!el) return;
    const result=schema.safeParse(el.value);
    el.setCustomValidity(result.success ? "" : result.error.issues[0].message);
    if (!el.value || result.success) setError("");
  },[props.value,schema]);

  return <span className="block min-w-0">
    <input {...props} ref={input} name={name} type="tel" autoComplete="tel" required={!zalo}
      className={`w-full ${props.className || ""} ${error?"ring-1 ring-error":""}`}
      aria-invalid={!!error} aria-describedby={error?errorId:undefined}
      onChange={event=>{validate(event.currentTarget,!!error);onChange?.(event)}}
      onBlur={event=>{validate(event.currentTarget,true);onBlur?.(event)}}
      onInvalid={event=>{
        event.preventDefault();
        const el=event.currentTarget;
        validate(el,true);
        if(el.form?.querySelector(":invalid")===el) el.focus();
      }}/>
    {error && <span id={errorId} role="alert" className="block mt-1 text-body-sm text-error">{error}</span>}
  </span>;
}

