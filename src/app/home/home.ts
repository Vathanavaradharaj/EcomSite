import { Component } from '@angular/core';
import { RouterLink, Router } from "@angular/router";
import { CommonModule, CurrencyPipe } from "@angular/common";
import { FormsModule } from '@angular/forms';
import { Api } from '../api';
import { Product, Carts } from '../data';
import { forkJoin } from 'rxjs';
import { NavbarComponent } from "../navbar/navbar";
import { Footer } from "../footer/footer";

type productnew = Product & { currentImageIndex: number };

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CurrencyPipe, CommonModule, RouterLink, FormsModule, NavbarComponent, Footer],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

  currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  username = this.currentUser?.username ?? "Guest";

  userId: string = "";

  popUp = false;
  viewListPopup = false;
  selectItem: any = null;
  items: productnew[] = [];
  AddItem: any[] = [];

  constructor(private router: Router, private api: Api) { }

  ngOnInit() {
    const uid = this.api.getCurrentUserId();
    this.userId = uid ?? "";

    console.log("USER ID =", this.userId);

    // LOAD PRODUCTS – FIX BACKEND FIELD CASE ISSUES
    this.api.getProducts().subscribe((res: any[]) => {
      this.items = res.map(p => {
  const base64 = p.itemImage || p.itemimage || "";
  let mime = "image/*";

  // auto detect
  if (base64.startsWith("/9j/")) mime = "image/jpeg";
  else if (base64.startsWith("iVBOR")) mime = "image/png";
  else if (base64.startsWith("R0lGOD")) mime = "image/gif";
  else if (base64.startsWith("UklGR")) mime = "image/webp";
  else if (base64.startsWith("Qk")) mime = "image/bmp";

  return {
    id: p.id ?? p.Id ?? "",
    itemName: p.itemname ?? p.itemName ?? "",
    itemPrice: p.itemprice ?? p.itemPrice ?? 0,
    userId: p.userId ?? p.UserId ?? "",
    imageSrc: base64 ? `data:${mime};base64,${base64}` : "",
    currentImageIndex: 0
  };
});

    });
  }

  onclick(item: any) {
    if (!item) return;
    this.selectItem = item;
    this.popUp = true;
  }

  // ADD TO CART
  confirm(item: any) {
    if (!item) return;

    if (!this.userId) {
      alert("Please login first!");
      this.router.navigate(['/login']);
      return;
    }

    const productId = item.id;

    // FIX: Normalize cart data to lowercase
    this.api.getCart().subscribe((cart: Carts[]) => {
      const fixedCart = cart.map(c => ({
        ...c,
        userId: c.userId ?? (c as any).UserId,
        productId: c.productId ?? (c as any).ProductId
      }));

      const exists = fixedCart.some(c => c.productId === productId);

      if (exists) {
        alert("This item is already in your cart!");
        this.popUp = false;
        this.selectItem = null;
        return;
      }

      const newCartItem: Carts = {
        id: "",
        userId: this.userId,
        productId: productId,
        productName: item.itemname,
        price: item.itemprice,
        quantity: 1,
        total: item.itemprice,
        addedDate: new Date().toISOString()
      };

      this.api.addCart(newCartItem).subscribe(() => {
        alert("Item added to cart!");
        this.popUp = false;
        this.selectItem = null;
      });
    });
  }

  addItem(item: any) {
    if (!item) return;
    const exists = this.AddItem.some(i => i.itemname === item.itemname);
    if (!exists) this.AddItem.push(item);
    else alert("This item is already in the list");
  }

  // ADD MULTIPLE ITEMS
  proccedToTask() {

    if (!this.AddItem.length) return;

    if (!this.userId) {
      alert("Please login!");
      return;
    }

    this.api.getCart().subscribe(cart => {

      const fixedCart = cart.map(c => ({
        ...c,
        userId: c.userId ?? (c as any).UserId,
        productId: c.productId ?? (c as any).ProductId
      }));

      const requests = [];

      for (let item of this.AddItem) {
        const exists = fixedCart.some(c => c.productId === item.id);

        if (!exists) {
          const cartItem: Carts = {
            id: "",
            userId: this.userId,
            productId: String(item.id),
            productName: item.itemname,
            price: item.itemprice,
            quantity: 1,
            total: item.itemprice,
            addedDate: new Date().toISOString()
          };

          requests.push(this.api.addCart(cartItem));
        }
      }

      if (!requests.length) {
        alert("All items already in your cart!");
        return;
      }

      forkJoin(requests).subscribe(() => {
        alert("All items added to your cart!");
        this.AddItem = [];
        this.viewListPopup = false;
        localStorage.removeItem("additem");
        this.router.navigate(['/cart']);
      });
    });
  }

  // REMOVE ITEM FROM CART
  remove(item: any) {
    this.api.getCart().subscribe(cart => {

      const fixedCart = cart.map(c => ({
        ...c,
        userId: c.userId ?? (c as any).UserId,
        productId: c.productId ?? (c as any).ProductId
      }));

      const dbCartItem = fixedCart.find(c => c.productId === item.id);

      if (!dbCartItem) {
        alert("Item not found in your cart!");
        return;
      }

      this.api.deleteCart(dbCartItem.id).subscribe(() => {
        alert("Item removed!");
      });
    });
  }

  showItemList() {
    this.viewListPopup = true;
  }

  cancel() {
    this.popUp = false;
    this.selectItem = null;
    this.viewListPopup = false;
  }

  logout() {
    localStorage.removeItem("currentUser");
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }

  DaysLeft(orderDate: string, deliveryDate: string): string {
    const order = new Date(orderDate);
    const delivery = new Date(deliveryDate);

    const diff = Math.ceil((delivery.getTime() - order.getTime()) / (1000 * 3600 * 24));

    if (diff > 0) return `${diff} day${diff > 1 ? "s" : ""} left`;
    if (diff === 0) return "Arriving today";
    return "Delivered";
  }
}
