/**
 * DATABASE TIER (Entity Layer)
 * Persists user records, active sessions, reservations, and live parking capacities.
 */
class CampusDatabase {
  constructor() {
    const defaultUsers = [
      {
        id: "michael@subr.edu",
        altId: "U20240482",
        pwd: "password123",
        name: "Michael Black"
      }
    ];

    const defaultLots = [
      { code: "A1", id: "Lot A", name: "Lot A — Administration", permit: "Faculty/Staff", capacity: 120, occupied: 86 },
      { code: "B2", id: "Lot B", name: "Lot B — Smith Hall", permit: "Student", capacity: 200, occupied: 119 },
      { code: "C3", id: "Lot C", name: "Lot C — Stadium", permit: "General", capacity: 450, occupied: 230 },
      { code: "D4", id: "Lot D", name: "Lot D — Health Sciences", permit: "Faculty/Staff", capacity: 90, occupied: 90 },
      { code: "E5", id: "Lot E", name: "Lot E — Student Union", permit: "Student", capacity: 180, occupied: 118 },
      { code: "F6", id: "Lot F", name: "Lot F — Visitor Center", permit: "Visitor", capacity: 60, occupied: 42 }
    ];

    this.users = JSON.parse(localStorage.getItem("cg_users")) || defaultUsers;
    this.parkingLots = JSON.parse(localStorage.getItem("cg_lots")) || defaultLots;
    this.reservations = JSON.parse(localStorage.getItem("cg_reservations")) || [];

    this.apps = {
      "Campus Glide": { name: "Campus Glide", status: "active" },
      "My Schedule": { name: "My Schedule", status: "coming_soon" },
      "Health Portal": { name: "Health Portal", status: "coming_soon" },
      "Financial Aid": { name: "Financial Aid", status: "coming_soon" },
      "Jaguar Learn": { name: "Jaguar Learn", status: "coming_soon" },
      "SU Library": { name: "SU Library", status: "coming_soon" }
    };

    this.save();
  }

  save() {
    localStorage.setItem("cg_users", JSON.stringify(this.users));
    localStorage.setItem("cg_lots", JSON.stringify(this.parkingLots));
    localStorage.setItem("cg_reservations", JSON.stringify(this.reservations));
  }

  resetDemo() {
    localStorage.removeItem("cg_lots");
    localStorage.removeItem("cg_reservations");
    window.location.reload();
  }

  resetDemoAccounts() {
    this.users = [
      {
        id: "michael@subr.edu",
        altId: "U20240482",
        pwd: "password123",
        name: "Michael Black"
      }
    ];
    this.save();
  }

  isSuIdTaken(suId) {
    return this.users.some((u) => u.altId && u.altId.toUpperCase() === suId.trim().toUpperCase());
  }

  StoreCred(id, pwd, name = "Jaguar Student", suId = "") {
    const emailExists = this.users.some((u) => u.id.toLowerCase() === id.trim().toLowerCase());
    if (emailExists || this.isSuIdTaken(suId)) {
      return false;
    }

    this.users.push({
      id: id.trim(),
      altId: suId.trim().toUpperCase(),
      pwd: pwd,
      name: name.trim() || "Jaguar Student"
    });
    this.save();
    return true;
  }

  GetCred(id) {
    const found = this.users.find(
      (u) =>
        u.id.toLowerCase() === id.trim().toLowerCase() ||
        (u.altId && u.altId.toUpperCase() === id.trim().toUpperCase())
    );
    if (!found) return { idverify: "", pwdverify: "", user: null };
    return { idverify: found.id, pwdverify: found.pwd, user: found };
  }

  AppData(appchoice) {
    return this.apps[appchoice] || null;
  }

  hasActiveReservation(userId) {
    return this.reservations.some((r) => r.userId === userId);
  }

  Availability(lotId) {
    const lot = this.parkingLots.find((l) => l.id === lotId);
    if (!lot) return false;
    if (lot.capacity - lot.occupied > 0) {
      lot.occupied += 1;
      this.save();
      return true;
    }
    return false;
  }

  GetAvailability(lotId) {
    const lot = this.parkingLots.find((l) => l.id === lotId);
    return lot ? lot.capacity - lot.occupied : 0;
  }

  addReservation(resObj) {
    if (this.hasActiveReservation(resObj.userId)) return false;
    this.reservations.push(resObj);
    this.save();
    return true;
  }

  removeReservation(resId) {
    const target = this.reservations.find((r) => r.id === resId);
    if (target) {
      const lot = this.parkingLots.find((l) => l.id === target.lotId);
      if (lot && lot.occupied > 0) {
        lot.occupied -= 1;
      }
      this.reservations = this.reservations.filter((r) => r.id !== resId);
      this.save();
    }
  }

  simulateSpotsOpening(lotId, count = 3) {
    const lot = this.parkingLots.find((l) => l.id === lotId);
    if (!lot) return 0;
    lot.occupied = Math.max(0, lot.occupied - count);
    this.save();
    return lot.capacity - lot.occupied;
  }

  simulateAmbientTraffic(activeQueueLotId = null) {
    this.parkingLots.forEach((lot) => {
      if (lot.id === activeQueueLotId) {
        if (lot.occupied > 0) {
          lot.occupied -= 1;
        }
        return;
      }
      const shifts = [-2, -1, 1, 2];
      const delta = shifts[Math.floor(Math.random() * shifts.length)];
      lot.occupied = Math.max(0, Math.min(lot.capacity, lot.occupied + delta));
    });
    this.save();
  }
}