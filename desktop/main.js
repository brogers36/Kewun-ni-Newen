/* Kewün Newen desktop shell (Dec 11, for a possible Steam release).
   Loads the same game as the web copy (app/index.html, copied from www/ by tools/desktop/build.sh).
   Saves live in the app's own storage (localStorage under the user's app-data folder), so they survive updates.
   Links that leave the game (feedback mail, web pages) open in the system's own mail app or browser. */
const {app,BrowserWindow,shell,Menu}=require('electron');
const path=require('path');
app.setName('Kewün Newen');
Menu.setApplicationMenu(null);
function create(){
  const w=new BrowserWindow({width:1280,height:760,minWidth:640,minHeight:400,backgroundColor:'#0a0814',show:false,
    title:'Kewün Newen',icon:path.join(__dirname,'icon.png'),autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,autoplayPolicy:'no-user-gesture-required'}});
  w.once('ready-to-show',()=>w.show());
  w.webContents.setWindowOpenHandler(({url})=>{if(/^(https?|mailto):/.test(url))shell.openExternal(url);return{action:'deny'}});
  w.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('file:')){e.preventDefault();if(/^(https?|mailto):/.test(url))shell.openExternal(url)}});
  w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&(i.key==='F11'||(i.alt&&i.key==='Enter'))){w.setFullScreen(!w.isFullScreen());e.preventDefault()}});
  w.loadFile(path.join(__dirname,'app','index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed',()=>app.quit());
