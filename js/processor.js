/**
 * PROCESSOR TIER (Control Layer)
 * Handles validation, credential matching, app routing, and queue threshold checks.
 */
class CampusProcessor {
  constructor(database) {
    this.db = database;
  }

  // UML Method: makeAccount(id: String, pwd: String): boolean
  makeAccount(id, pwd, name) {
    if (!id || !pwd) return false;
    return this.db.StoreCred(id, pwd, name);
  }

  // UML Method: Verify(id: String, pwd: String): { access: boolean, user: object }
  Verify(id, pwd) {
    const record = this.db.GetCred(id);
    const access = this.Match(id, pwd, record.idverify, record.pwdverify, record.user);
    return { access, user: access ? record.user : null };
  }

  // UML Method: Match(id, pwd, idverify, pwdverify): boolean
  Match(id, pwd, idverify, pwdverify, userObj) {
    if (!userObj) return false;
    const idMatches =
      id.trim().toLowerCase() === idverify.toLowerCase() ||
      id.trim() === userObj.altId;
    return idMatches && pwd === pwdverify;
  }

  // UML Method: AppDisplay(appchoice: String): { status: string, appView: string }
  AppDisplay(appchoice) {
    const appData = this.db.AppData(appchoice);
    if (!appData) {
      return { status: "error", appView: "Application not found." };
    }
    if (appData.status === "coming_soon") {
      return {
        status: "coming_soon",
        appView: `${appData.name} is scheduled for a future update.`
      };
    }
    return { status: "ready", appView: appData.name };
  }

  // UML Method: ParkingLotInfo(lots: String): boolean
  ParkingLotInfo(lotId) {
    return this.db.Availability(lotId);
  }

  // UML Method: LotQueue(lotId: String, request: int): boolean
  // Evaluates Alert: boolean = lots > request
  LotQueue(lotId, request) {
    const openLots = this.db.GetAvailability(lotId);
    const alert = openLots > parseInt(request, 10);
    return alert;
  }
}