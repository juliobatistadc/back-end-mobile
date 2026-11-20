import { Router } from "express";
import { createNewUser, getAllUsers, login } from "../handlers/user.js";
import { createMeasure, getAllMeasures, getAllMeasures2, getOneMeasure, getAllMeasuresFromUser } from "../handlers/measure.js";
import { logged, verifyToken } from "./protectedRoute.js";
import { verifyValidMeasures } from "../midlewares/measureMidlewares.js";
import { verifyUniqueEmail } from "../midlewares/userMidlewares.js";
import { getRedisData, setRedisData, invalidatCache} from "../midlewares/redisMidlewares.js";
import { createAliment, getAllAliments } from "../handlers/aliment.js";
import { getAllConsumedAlimentsByUser, includeAlimentConsumed } from "../handlers/alimentConsumed.js";

const router = Router();

router.route("/measure").get(verifyToken, getAllMeasures);
router.route("/measure/user/:alunoId").get(getAllMeasuresFromUser).post(verifyToken, verifyValidMeasures, createMeasure);
router.route("/measure/:id").get(getOneMeasure);
router.route("/user").get(verifyToken, getAllUsers).post(verifyUniqueEmail, createNewUser);
router.route("/login").post(login);
router.route("/logged").post(logged);
router.route("/aliment").post(createAliment).get(getAllAliments);
router.route("/aliment/:userId/:alimentId").post(includeAlimentConsumed);
router.route("/aliment/:id").get(getAllConsumedAlimentsByUser);

router.route("/measure2/:key").get(getRedisData, getAllMeasures2, setRedisData);

export default router