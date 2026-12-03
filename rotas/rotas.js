import { Router } from "express";
import { createNewUser, getAllUsers, login } from "../handlers/user.js";
import { createMeasure, getAllMeasures, getAllMeasures2, getOneMeasure, getAllMeasuresFromUser } from "../handlers/measure.js";
import { getUserId, logged, verifyToken } from "./protectedRoute.js";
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

router.route("/aliment{/:page}{/:limit}").post(invalidatCache, createAliment).get(getRedisData, getAllAliments, setRedisData);  //redis
router.route("/aliment-consumed").post(getUserId, includeAlimentConsumed);
router.route("/aliment-by-user/:id").get(getAllConsumedAlimentsByUser);

router.route("/exercise{/:id}").post().get().put().delete();

router.route("/treino/:id").post().get();

router.route("/measure2/:key").get(getRedisData, getAllMeasures2, setRedisData);

export default router