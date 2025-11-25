import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class Location {
  statesWithCities = [
  { state: "Andhra Pradesh", cities: ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool"] },
  { state: "Arunachal Pradesh", cities: ["Itanagar", "Tawang", "Pasighat", "Ziro", "Namsai"] },
  { state: "Assam", cities: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Tezpur"] },
  { state: "Bihar", cities: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnea"] },
  { state: "Chhattisgarh", cities: ["Raipur", "Bilaspur", "Durg", "Korba", "Raigarh"] },
  { state: "Goa", cities: ["Panaji", "Margao", "Mapusa", "Vasco da Gama", "Ponda"] },
  { state: "Gujarat", cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"] },
  { state: "Haryana", cities: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar"] },
  { state: "Himachal Pradesh", cities: ["Shimla", "Manali", "Dharamshala", "Solan", "Mandi"] },
  { state: "Jharkhand", cities: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar"] },
  { state: "Karnataka", cities: ["Bengaluru", "Mysuru", "Mangaluru", "Hubli", "Belagavi"] },
  { state: "Kerala", cities: ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kannur"] },
  { state: "Madhya Pradesh", cities: ["Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain"] },
  { state: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad"] },
  { state: "Manipur", cities: ["Imphal", "Thoubal", "Kakching", "Churachandpur", "Bishnupur"] },
  { state: "Meghalaya", cities: ["Shillong", "Tura", "Nongpoh", "Jowai", "Baghmara"] },
  { state: "Mizoram", cities: ["Aizawl", "Lunglei", "Champhai", "Serchhip", "Kolasib"] },
  { state: "Nagaland", cities: ["Kohima", "Dimapur", "Mokokchung", "Wokha", "Zunheboto"] },
  { state: "Odisha", cities: ["Bhubaneswar", "Cuttack", "Rourkela", "Sambalpur", "Berhampur"] },
  { state: "Punjab", cities: ["Amritsar", "Ludhiana", "Jalandhar", "Patiala", "Mohali"] },
  { state: "Rajasthan", cities: ["Jaipur", "Udaipur", "Jodhpur", "Kota", "Ajmer"] },
  { state: "Sikkim", cities: ["Gangtok", "Namchi", "Geyzing", "Mangan", "Ravangla"] },
  { state: "Tamil Nadu", cities: ["Chennai", "Coimbatore", "Madurai", "Trichy", "Salem"] },
  { state: "Telangana", cities: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"] },
  { state: "Tripura", cities: ["Agartala", "Udaipur", "Dharmanagar", "Kailashahar", "Belonia"] },
  { state: "Uttar Pradesh", cities: ["Lucknow", "Kanpur", "Varanasi", "Agra", "Noida"] },
  { state: "Uttarakhand", cities: ["Dehradun", "Haridwar", "Rishikesh", "Haldwani", "Nainital"] },
  { state: "West Bengal", cities: ["Kolkata", "Siliguri", "Howrah", "Durgapur", "Asansol"] }
];
  getStates() {
    return this.statesWithCities.map(item => item.state);
  }

  getCitiesByState(state: string) {
    const result = this.statesWithCities.find(item => item.state === state);
    return result ? result.cities : [];
  }
}
