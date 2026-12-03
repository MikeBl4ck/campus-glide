/**
 * PROCESSOR TIER (Control Layer)
 * Handles validation, SU ID checks, credential matching, app routing, and reservation/queue rules.
 */
class CampusProcessor {
  constructor(database) {
    this.db = database;
  }

  validateSuId(suId) {
    return /^U\d{8}$/i.test(suId.trim());
  }

  makeAccount(id, pwd, name, suId) {
    if (!id || !pwd || !suId) {
      return { ok: false, reason: "All fields are required." };
    }
    if (!this.validateSuId(suId)) {
      return { ok: false, reason: "Invalid SU ID format. Must be 'U' followed by 8 digits (e.g., U00123456)." };
    }
    if (this.db.GetCred(id).user) {
      return { ok: false, reason: "That university email is already registered." };
    }
    if (this.db.isSuIdTaken(suId)) {
      return { ok: false, reason: "That SU Student ID (" + suId.toUpperCase() + ") is already registered." };
    }

    const stored = this.db.StoreCred(id, pwd, name, suId);
    return stored
      ? { ok: true, reason: "Account created!" }
      : { ok: false, reason: "Could not save account." };
  }

  Verify(id, pwd) {
    const record = this.db.GetCred(id);
    const access = this.Match(id, pwd, record.idverify, record.pwdverify, record.user);
    return { access: access, user: access ? record.user : null };
  }

  Match(id, pwd, idverify, pwdverify, userObj) {
    if (!userObj) return false;
    const idMatches =
      id.trim().toLowerCase() === idverify.toLowerCase() ||
      (userObj.altId && id.trim().toUpperCase() === userObj.altId.toUpperCase());
    return idMatches && pwd === pwdverify;
  }

  AppDisplay(appchoice) {
    const appData = this.db.AppData(appchoice);
    if (!appData) {
      return { status: "error", appView: "Application not found." };
    }
    if (appData.status === "coming_soon") {
      return {
        status: "coming_soon",
        appView: appData.name + " is scheduled for a future update."
      };
    }
    return { status: "ready", appView: appData.name };
  }

  ParkingLotInfo(lotId, userId) {
    if (this.db.hasActiveReservation(userId)) {
      return { ok: false, reason: "Limit Reached: You already have an active reservation. Release your current spot before booking another lot." };
    }
    const available = this.db.Availability(lotId);
    return available
      ? { ok: true, reason: "Confirmed" }
      : { ok: false, reason: "Full" };
  }

  LotQueue(lotId, request) {
    const openLots = this.db.GetAvailability(lotId);
    return openLots > parseInt(request, 10);
  }
}