import { contextBridge } from 'electron';

// Di Praktikum 09 kita akan setup IPC bridge di sini
contextBridge.exposeInMainWorld('api', {
  // Contoh placeholder
  ping: () => 'pong'
});
