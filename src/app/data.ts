export interface User {
  id: string;
  username: string;
  password: string;
  role: string;
}

export interface Product {
  id: string;
  itemName: string;
  itemPrice: number;
 // itemimage: string[];     // array of base64 strings
  imageSrc?: string;        // optional field for UI
  userId : string;
}

export interface Carts {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  total: number;
  addedDate: string;
}
export interface OrderItem {
  id?: number;
  userId: string;
  productId: string;
  quantity: number;
  price: number;
  total?: number;
  orderDate: string;
  expectedDeliveryDate: string;
}


export interface RegisterUser {
  id: string;                     // FIXED → was "id: ''" which is wrong
  username: string;
  email: string;
  password: string;
  profileimage: string;
  role: string;
  country: string;
  state: string;
  city: string;
  termsAccpted: boolean;
}
