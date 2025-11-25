import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../api';
import { Carts, OrderItem } from '../data';
import { NavbarComponent } from "../navbar/navbar";
import { Footer } from "../footer/footer";

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, CommonModule, FormsModule, NavbarComponent, Footer],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {

  cartitems: any[] = [];
  userId: string = "";
  username: string = "guest";

  constructor(private router: Router, private api: Api) {}

  ngOnInit() {
    // Load logged-in username
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      this.username = user.username;
    }

    this.userId = this.api.getCurrentUserId() ?? "";
    this.fetchCart();
  }

  // ------------------ LOAD CART ----------------------
  fetchCart() {
    this.cartitems = [];

    this.api.getCart().subscribe({
      next: (cartRows: Carts[]) => {
        cartRows.forEach(row => {

          this.api.getProductsById(row.productId).subscribe({
            next: product => {
              const mergedItem = {
                ...row,
                productName: product.itemName,
                price: product.itemPrice,
                imageSrc: product.imageSrc,
                quantity: row.quantity || 1
              };

              // prevent duplicates
              if (!this.cartitems.find(x => x.id === mergedItem.id)) {
                this.cartitems.push(mergedItem);
              }
            },
            error: err => console.error('Product load failed:', err)
          });

        });
      },
      error: err => {
        console.error("Failed to load cart:", err);
        this.cartitems = [];
      }
    });
  }

  // ------------------ UPDATE QUANTITY ----------------
  updateQuantity(item: any) {
    if (!item.quantity || item.quantity < 1) item.quantity = 1;

    this.api.updateCart(item.id, item).subscribe({
      next: () => {},
      error: err => console.error('Update failed', err)
    });
  }

  // ------------------ REMOVE ITEM --------------------
  removeItem(item: any) {
    this.api.deleteCart(item.id).subscribe({
      next: () => {
        this.cartitems = this.cartitems.filter(c => c.id !== item.id);
      },
      error: err => console.error("Delete failed", err)
    });
  }

  // ------------------ CART TOTAL ---------------------
  getCartTotal(): number {
    return this.cartitems.reduce(
      (sum, item) => sum + (item.price * (item.quantity || 1)),
      0
    );
  }

  // ------------------ BUY 1 PRODUCT ------------------
  buyProduct(item: any) {
    if (!this.userId) {
      alert("Please login to place an order.");
      return;
    }

    const order: OrderItem = {
      userId: this.userId,
      productId: item.productId,
      quantity: item.quantity || 1,
      price: item.price,
      orderDate: new Date().toISOString(),
      expectedDeliveryDate: new Date(Date.now() + 3 * 86400000).toISOString()
    };

    this.api.placeOrder(order).subscribe({
      next: () => {
        alert("Order placed!");
        this.removeItem(item);
      },
      error: err => {
        console.error("Order failed", err);
        alert("Failed to place order.");
      }
    });
  }

  // ------------------ BUY ALL PRODUCTS ----------------
  buyAllProducts() {
    if (!this.userId) {
      alert("Please login to place orders.");
      return;
    }

    const orders = this.cartitems.map(item => ({
      userId: this.userId,
      productId: item.productId,
      quantity: item.quantity || 1,
      price: item.price,
      orderDate: new Date().toISOString(),
      expectedDeliveryDate: new Date(Date.now() + 3 * 86400000).toISOString()
    }));

    orders.forEach(order => {
      this.api.placeOrder(order).subscribe({
        next: () => {},
        error: err => console.error("Order failed", err)
      });
    });

    alert('All orders placed successfully!');
    this.cartitems = [];
  }

  // ------------------ Helpers ------------------------
  logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  DaysLeft(orderDate: string, deliveryDate: string): string {
    const order = new Date(orderDate);
    const delivery = new Date(deliveryDate);
    const diff = Math.ceil((delivery.getTime() - order.getTime()) / 86400000);

    if (diff > 0) return `${diff} day${diff > 1 ? 's' : ''} left`;
    if (diff === 0) return "Arriving today";
    return "Delivered";
  }
}
