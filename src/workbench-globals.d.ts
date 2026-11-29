declare module '*adaptive-motion.js'
declare var AdaptiveMotion: {
 plan:(cues:any[],duration:number,profile?:string,materials?:any[],palette?:string[])=>{version:number;method:string;scenes:any[];requirements:any[]};
 draw:(ctx:CanvasRenderingContext2D,width:number,height:number,time:number,scene:any,images?:Map<string,HTMLImageElement>)=>void;
 kind:(text:string)=>string;
 theme:(profile?:string,palette?:string[])=>any;
}
