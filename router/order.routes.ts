import {Router} from "express"
import orderController from "../controller/order.controller.js"



const router = Router()

router.post("/",orderController.create)
router.get("/",orderController.getAll)
router.get("/:id",orderController.getOne)
router.put("/:id",orderController.update)
router.delete("/:id",orderController.delete)

export default router
