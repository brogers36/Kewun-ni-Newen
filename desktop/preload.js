// tells the game it runs as the desktop app, so it hides the "install" buttons of the web copy
const {contextBridge}=require('electron');
contextBridge.exposeInMainWorld('KEWUN_DESKTOP',true);
