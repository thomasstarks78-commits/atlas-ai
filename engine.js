let generator, loading;
const report=(type,text)=>self.postMessage({type,text});
report('progress','AI worker started…');
async function load(){
 report('progress','Loading AI runtime…');
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2');
 env.allowLocalModels=false;
 env.backends.onnx.wasm.numThreads=1;
 report('progress','Downloading small AI model…');
 return pipeline('text-generation','onnx-community/SmolLM2-135M-Instruct',{device:'wasm',dtype:'q4',progress_callback:p=>{if(p.status==='progress')report('progress',`Downloading ${p.file||'model'}: ${Math.round(p.progress||0)}%`);}});
}
self.onmessage=async ({data})=>{try{
 generator=generator||await (loading||(loading=load()));
 report('progress','Generating response…');
 const out=await generator(data.messages,{max_new_tokens:80,do_sample:false,return_full_text:false});
 let t=out[0].generated_text;if(Array.isArray(t))t=t.at(-1)?.content;
 if(typeof t!=='string'||!t.trim())throw Error('Model returned no text');
 report('answer',t.trim());
}catch(e){loading=null;generator=null;report('error',String(e.stack||e.message||e));}};
