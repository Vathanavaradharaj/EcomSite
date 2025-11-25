import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { Product, User, Carts, OrderItem, RegisterUser } from './data';

@Injectable({
  providedIn: 'root'
})
export class Api {

  private apiBaseUrl = 'http://localhost:5237/api';

  constructor(private http: HttpClient) { }

  // Fixed: get stored userId as plain string
  getCurrentUserId(): string | null {
    return localStorage.getItem('currentUserId');
  }

  //---------------- USERS ----------------
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiBaseUrl}/Users`);
  }

  addUser(user: User): Observable<User> {
    return this.http.post<User>(`${this.apiBaseUrl}/Users`, user);
  }
    getUserById(id: string) {
  return this.http.get<any>(`${this.apiBaseUrl}/Users/${id}`);
}

  updateUser(id: string, user: User): Observable<User> {
    return this.http.put<User>(`${this.apiBaseUrl}/Users/${id}`, user);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/Users/${id}`);
  }

  //---------------- PRODUCTS ----------------
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiBaseUrl}/Product`);
  }

  getProductsById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiBaseUrl}/Product/${id}`);
  }

  addProduct(formData: FormData): Observable<any> {
    const name = encodeURIComponent(formData.get('name') as string);
    const price = encodeURIComponent(formData.get('price') as string);
    const seller = encodeURIComponent(formData.get('seller') as string);

    return this.http.post(
      `${this.apiBaseUrl}/Product/add?name=${name}&price=${price}&seller=${seller}`,
      formData
    );
  }

  updateProduct(id: string, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.apiBaseUrl}/Product/${id}`, product);
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/Product/${id}`);
  }

  //---------------- CART ----------------
  getCart(): Observable<Carts[]> {
    const userId = this.getCurrentUserId();

    return this.http.get<Carts[]>(`${this.apiBaseUrl}/Cart`).pipe(
      map(carts => carts.filter(cart => cart.userId === userId))
    );
  }

  getCartById(userId: string): Observable<Carts[]> {
    return this.http.get<Carts[]>(`${this.apiBaseUrl}/Cart/${userId}`).pipe(
      catchError(err => err.status === 404 ? of([]) : throwError(() => err))
    );
  }

  addCart(cart: Carts): Observable<Carts> {
    return this.http.post<Carts>(`${this.apiBaseUrl}/Cart`, cart);
  }

  updateCart(id: string, cart: Carts): Observable<Carts> {
    return this.http.put<Carts>(`${this.apiBaseUrl}/Cart/${id}`, cart);
  }

  deleteCart(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/Cart/${id}`);
  }

  //---------------- ORDERS ----------------
  getOrders(): Observable<OrderItem[]> {
    return this.http.get<OrderItem[]>(`${this.apiBaseUrl}/OrderItem`);
  }

  getOrdersByUser(userId: string): Observable<OrderItem[]> {
    return this.http.get<OrderItem[]>(`${this.apiBaseUrl}/OrderItem/${userId}`);
  }

  placeOrder(order: OrderItem): Observable<OrderItem> {
    return this.http.post<OrderItem>(`${this.apiBaseUrl}/OrderItem`, order);
  }

  updateOrder(orderId: string, order: OrderItem): Observable<OrderItem> {
    return this.http.put<OrderItem>(`${this.apiBaseUrl}/OrderItem/${orderId}`, order);
  }

  deleteOrder(orderId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/OrderItem/${orderId}`);
  }

  //---------------- REGISTER ----------------
  registerFull(user: RegisterUser): Observable<RegisterUser> {
    return this.http.post<RegisterUser>(`${this.apiBaseUrl}/RegisterUser`, user);
  }

getRegisteredUsers(): Observable<RegisterUser[]> {
  return this.http.get<RegisterUser[]>(`${this.apiBaseUrl}/RegisterUser`);
}
}