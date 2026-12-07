import express from "express";
import qualificationCtrl from "../controllers/qualification.controller.js";
import authCtrl from "../controllers/auth.controller.js";

const router = express.Router();

// Protected routes - a signed in user (user or admin) can read,
// only the admin can create, update and delete
router
  .route("/api/qualifications")
  .get(authCtrl.requireSignin, qualificationCtrl.list)
  .post(authCtrl.requireSignin, authCtrl.isAdmin, qualificationCtrl.create)
  .delete(authCtrl.requireSignin, authCtrl.isAdmin, qualificationCtrl.removeAll);

router
  .route("/api/qualifications/:qualificationId")
  .get(authCtrl.requireSignin, qualificationCtrl.read)
  .put(authCtrl.requireSignin, authCtrl.isAdmin, qualificationCtrl.update)
  .delete(authCtrl.requireSignin, authCtrl.isAdmin, qualificationCtrl.remove);

router.param("qualificationId", qualificationCtrl.qualificationByID);

export default router;
