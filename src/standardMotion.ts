/** New, project-isolated visual vocabulary: annotation desk, not the travel style. */
export const standardModes=[['hook','投入与效果'],['thesis','定义正确答案'],['cases','行为识别案例'],['fall','过程与状态'],['field','现场与业务'],['spectrum','样本中性区'],['context','同动作不同场景'],['enumerate','枚举现场情况'],['classify','逐项标注'],['consensus','三方标准共识'],['data','数据与问题覆盖'],['conclusion','先定义再解答'],['question','验收问题'],['identity','片尾名牌']] as const
export const standardColors={ink:'#202421',paper:'#f3f2ec',orange:'#e66b40',muted:'#a4aaa2',line:'#555d54',white:'#ffffff',sage:'#b7c9a3'}
export const unit=(v:number)=>Math.max(0,Math.min(1,v))
export const smooth=(v:number)=>{const x=unit(v);return x*x*(3-2*x)}
export const standardEnter=(t:number,delay=0)=>1-(1-unit((t-delay)/.38))**3
export const standardFocus=(t:number,start:number,end:number)=>smooth((t-start)/.12)*smooth((end-t)/.15)
