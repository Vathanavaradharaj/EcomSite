// import { Injectable } from '@angular/core';
// import { Router } from '@angular/router';
// import { IDBPDatabase, openDB } from 'idb';

// @Injectable({
//   providedIn: 'root'
// })
// export class IndexedDB {
//   [x: string]: any;
// private dbpromise: Promise<IDBPDatabase>;
// constructor(){
//   this.dbpromise = this.initDB();
// }

// private async initDB(){
//   return openDB('sellerDB',1,{
//     upgrade(db) {
//         if (!db.objectStoreNames.contains('users'))
//           db.createObjectStore('users', { keyPath: 'username' });

//         if (!db.objectStoreNames.contains('products'))
//           db.createObjectStore('products', { keyPath: 'itemid', autoIncrement: true });

//         if (!db.objectStoreNames.contains('cartItems'))
//           db.createObjectStore('cartItems', { keyPath: 'id', autoIncrement: true });

//         if (!db.objectStoreNames.contains('orders'))
//           db.createObjectStore('orders', { keyPath: 'orderId' });
//       }
//     });
//   }


//   async add(store: string, value: any) {
//     const db = await this.dbpromise;
//     await db.add(store, value);
//   }

//   async getAll(store: string) {
//     const db = await this.dbpromise;
//     return db.getAll(store);
//   }

//  async deleteByFields(storeName: string, match: (item: any) => boolean) {
//   const db = await this.dbpromise;
//   const tx = db.transaction(storeName, 'readwrite');
//   const store = tx.objectStore(storeName);

//   const allItems = await store.getAll();
//   const allKeys = await store.getAllKeys();

//   allItems.forEach((item: any, index: number) => {
//     if (match(item)) {
//       store.delete(allKeys[index]);
//     }
//   });

//   await tx.done;
// }
// async update(storeName: string, key: any, value: any) {
//   const db = await this.dbpromise;
//   const tx = db.transaction(storeName, 'readwrite');
//   const store = tx.objectStore(storeName);
//   await store.put(value); 
//   await tx.done;
// }

//   async clear(store: string) {
//     const db = await this.dbpromise;
//     await db.clear(store);
//   }
// }