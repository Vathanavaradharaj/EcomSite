import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../api';
import { User, Product, OrderItem } from '../data';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})
export class Admin implements OnInit {

  selectedSection: 'users' | 'orders' | 'products' | '' = '';
  users: User[] = [];
  products: Product[] = [];
  orders: (OrderItem & { itemname?: string; total?: number })[] = [];
 allOrders: any[] = [];
  constructor(private api: Api, private router: Router) {}

  ngOnInit() {
    this.loadProducts();
    this.loadOrders();
    this.loadUsers();
  }
normalizeProduct(p: any) {
  return {
    id: p.id,
    itemName: p.itemname || p.itemName,
    itemPrice: p.itemprice || p.itemPrice,
    imageSrc: p.itemimage ? `data:image/png;base64,${p.itemimage}` :
              p.itemImage ? `data:image/png;base64,${p.itemImage}` : '',
    userId: p.userId || p.UserId
  };
}


  showSection(section: 'users' | 'orders' | 'products') {
    this.selectedSection = section;
  }

 loadProducts() {
  this.api.getProducts().subscribe({
    next: res => {
      this.products = res.map(p => this.normalizeProduct(p));
    },
    error: err => console.error('Failed to load products:', err)
  });
}
getBuyerName(userId: string): Promise<string> {
  return new Promise(resolve => {
    this.api.getUserById(userId).subscribe({
      next: (user: any) => resolve(user?.username || "Unknown"),
      error: () => resolve("Unknown")
    });
  });
}

async loadOrders() {
  this.api.getOrders().subscribe(async (orders: any[]) => {
    for (let o of orders) {
      o.buyerName = await this.getBuyerName(o.userId);
    }
    this.allOrders = orders;
  });
}


  loadUsers() {
    this.api.getUsers().subscribe(res => {
      this.users = res.filter(user => user.role !== 'admin');
    });
  }

  logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }

  // Calculate days left for delivery
  DaysLeft(orderDate: string, deliveryDate: string): string {
    const order = new Date(orderDate);
    const delivery = new Date(deliveryDate);
    const diff = Math.ceil((delivery.getTime() - order.getTime()) / (1000 * 3600 * 24));
    if (diff > 0) return `${diff} day${diff > 1 ? 's' : ''} left`;
    if (diff === 0) return 'Arriving today';
    return 'Delivered';
  }

  // Map orders to include product names and total price
formatOrders() {
  this.orders = this.orders.map(order => {
    // Find the product for this order
    const product = this.products.find(p => p.id === order.productId);
    
    return {
      ...order,
      itemname: product?.itemName || 'Unknown',
      itemprice: product?.itemPrice || order.price,  // fallback to order.price
      total: order.price * order.quantity
    };
  });
}

}
