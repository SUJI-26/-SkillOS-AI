import React,{useState} from 'react';
export function Field({label,children}){return <label className="field">{label}{children}</label>}
export function ErrorBox({error}){return error?<div role="alert" className="error">{String(error.message||error)}</div>:null}
export function Empty({children}){return <div className="panel muted text-center py-12">{children}</div>}
export function Progress({value}){return <div className="flex items-center gap-3"><progress max="100" value={value}/><span className="muted tabular-nums">{value}%</span></div>}
export function useAction(){const [busy,setBusy]=useState(false),[error,setError]=useState('');const run=async fn=>{setBusy(true);setError('');try{return await fn()}catch(e){setError(e.message||String(e));return undefined}finally{setBusy(false)}};return {busy,error,run,setError};}
