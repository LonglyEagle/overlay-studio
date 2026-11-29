// The recovered distribution does not contain the native analysis engine.
// Advertise that honestly so an optional refinement cannot block template use.
export async function smartAnalysisRoute(req,res,path,_origin){
  if(path==='/__studio/smart-analysis/capabilities'&&req.method==='GET'){
    res.setHeader('Content-Type','application/json');res.end(JSON.stringify({available:false,reason:'当前安装尚未包含本机人物与截图分析组件，基础模板套用可正常使用。'}));return true
  }
  if(path==='/__studio/smart-analysis'&&req.method==='POST'){
    res.statusCode=503;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'智能微调组件未安装，请使用基础模板套用并检查人物裁切与配图。',code:'SMART_ANALYSIS_UNAVAILABLE',recoverable:true}));return true
  }
  return false
}
