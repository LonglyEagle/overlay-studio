import App from './App'
// The old bundle retained an iframe shell but omitted its page server.
// Reconstructed PPT projects use the same durable, editable native timeline.
export default function PptWorkspace(){
 const params=new URLSearchParams(location.search),id=params.get('draft')??params.get('pptProject')??params.get('oralDraft')
 if(id&&!params.has('draft')){params.set('draft',id);history.replaceState(null,'','/?'+params)}
 return <App workspaceMode="ppt"/>
}
