import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2';
env.allowLocalModels=false;
let generator;
self.onmessage=async ({data})=>{try{
if(!generator){self.postMessage({type:'progress',text:'Downloading local model — first time only…'});generator=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{device:'wasm',dtype:'q4',progress_callback:p=>{if(p.status==='progress'&&Number.isFinite(p.progress))self.postMessage({type:'progress',text:'Loading '+(p.file||'model')+' '+Math.round(p.progress)+'%'})}})}
self.postMessage({type:'progress',text:'Thinking on your device…'});
const out=await generator(data.messages,{max_new_tokens:100,do_sample:true,temperature:0.7,return_full_text:false});let t=out[0].generated_text;if(Array.isArray(t))t=t.at(-1)?.content;if(typeof t!=='string'||!t.trim())throw Error('No response generated');self.postMessage({type:'answer',text:t.trim()});
}catch(e){self.postMessage({type:'error',text:String(e.message||e)})}};
