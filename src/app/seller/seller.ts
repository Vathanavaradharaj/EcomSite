import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../api';
import { Product, OrderItem } from '../data';
import { Footer } from "../footer/footer";
import { NavbarComponent } from "../navbar/navbar";

@Component({
  selector: 'app-seller',
  standalone: true,
  imports: [CommonModule, FormsModule, Footer, NavbarComponent,RouterLink ],
  templateUrl: './seller.html',
  styleUrls: ['./seller.css']
})
export class SellerComponent {

  currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  username = this.currentUser?.username ?? "Guest";
  userId: string = "";
  selectedSection: string = 'menu';

  productName: string = '';
  productPrice: number | null = null;
  selectedFile: File | null = null;
  selectedImagePreview: string | null = null;

  editingProductId: string | null = null;

  products: Product[] = [];
  myOrders: any[] = [];

  constructor(private router: Router, private api: Api) { }

  ngOnInit() {
    this.loadProducts();
     const uid = this.api.getCurrentUserId();
    this.userId = uid ?? "";
  }

  showSection(section: string) {
    this.selectedSection = section;
    if (section === 'myProducts') this.loadProducts();
    if (section === 'orders') this.loadOrders();
  }

  // ------------------ LOAD PRODUCTS ------------------

 loadProducts() {
  const currentUid = this.currentUser?.id;

  this.api.getProducts().subscribe({
    next: (res: any[]) => {
      this.products = res
        .map(p => this.normalizeProduct(p))
        .filter(p => p.userId === currentUid);

      this.loadOrders();
    },
    error: err => console.error('Error loading products:', err)
  });
}


  // ------------------ SELECT FILE ------------------

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.selectedFile = input.files[0];
    const reader = new FileReader();
    reader.onload = () => this.selectedImagePreview = reader.result as string;
    reader.readAsDataURL(this.selectedFile);
  }

  // ------------------ ADD / UPDATE PRODUCT ------------------

  addOrUpdateProduct() {
    if (!this.productName || !this.productPrice) {
      alert("Please fill product name and price");
      return;
    }

    const formData = new FormData();
    formData.append("name", this.productName);
    formData.append("price", this.productPrice.toString());
    formData.append("UserId", this.currentUser?.id || "");

    if (this.selectedFile) formData.append("image", this.selectedFile);

    // ---- UPDATE ----
if (this.editingProductId) {
  this.api.updateProduct(this.editingProductId, {
    id: this.editingProductId,
    itemName: this.productName,   // Correct case
    itemPrice: this.productPrice!,
    userId: this.userId
  }).subscribe({
    next: () => {
      alert("Product updated!");
      this.resetForm();
      this.loadProducts();
    },
    error: err => console.error("Error updating product:", err)
  });

  return;
}


    // ---- ADD ----
    this.api.addProduct(formData).subscribe({
      next: () => {
        alert("Product added!");
        this.resetForm();
        this.loadProducts();
      },
      error: err => console.error("Error adding product:", err)
    });
  }

  // ------------------ EDIT PRODUCT ------------------

  editProduct(product: Product) {
    this.editingProductId = product.id;
    this.productName = product.itemName;
    this.productPrice = product.itemPrice;
    this.selectedImagePreview = product.imageSrc || '';

    this.showSection('add');
  }

  // ------------------ DELETE PRODUCT ------------------

  deleteProduct(id: string) {
    if (!confirm("Are you sure?")) return;

    this.api.deleteProduct(id).subscribe({
      next: () => this.loadProducts(),
      error: err => console.error("Error deleting product:", err)
    });
  }

  // ------------------ RESET FORM ------------------

  resetForm() {
    this.productName = '';
    this.productPrice = null;
    this.selectedFile = null;             // FIXED (was undefined)
    this.selectedImagePreview = null;     // FIXED
    this.editingProductId = null;

    this.showSection("menu");
  }

  // ------------------ LOAD ORDERS ------------------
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
    const filtered = orders.filter(order =>
      this.products.some(p => p.id === order.productId)
    );

    for (let o of filtered) {
      o.buyerName = await this.getBuyerName(o.userId);
      o.expectedDelivery = o.expectedDeliveryDate; // FIX
    }

    this.myOrders = filtered;
  });
}


  // ------------------ UPDATE DELIVERY ------------------

 updateDelivery(order: any) {
  if (!order.expectedDelivery) {
    alert("Please select a date");
    return;
  }

  const dto = {
    id: order.id,
    userId: order.userId,
    productId: order.productId,
    quantity: order.quantity,
    price: order.price,
    total: order.total,
    orderDate: order.orderDate,
    expectedDeliveryDate: order.expectedDelivery
  };

  this.api.updateOrder(order.id, dto).subscribe({
    next: () => {
      alert("Delivery date saved!");
      this.loadOrders();
    },
    error: (err) => {
      console.error("Error updating delivery date:", err);
      alert("Failed to update delivery date.");
    }
  });
}


  // ------------------ LOGOUT ------------------

  logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
  detectMimeType(base64: string): string {
  if (base64.startsWith("/9j/")) return "image/jpeg";
  if (base64.startsWith("iVBOR")) return "image/png";
  if (base64.startsWith("R0lGOD")) return "image/gif";
  if (base64.startsWith("UklGR")) return "image/webp";
  if (base64.startsWith("Qk")) return "image/bmp";

  return "image/*"; // fallback
}

normalizeProduct(p: any) {
  let base64 = p.itemimage || p.itemImage;
  let imageSrc = "";

  if (base64) {
    const mime = this.detectMimeType(base64);
    imageSrc = `data:${mime};base64,${base64}`;
  }

  return {
    id: p.id,
    itemName: p.itemname || p.itemName,
    itemPrice: p.itemprice || p.itemPrice,
    imageSrc,
    userId: p.userId || p.UserId
  };
}


}
