var express = require("express");
var router = express.Router();

let inventoryModel = require("../schemas/inventories");

function parseQuantity(input) {
  let q = Number(input);
  if (!Number.isFinite(q) || q <= 0) return null;
  if (!Number.isInteger(q)) return null;
  return q;
}

router.get("/", async function (req, res) {
  let inventories = await inventoryModel.find({}).populate("product");
  res.send(inventories);
});

router.get("/:id", async function (req, res) {
  try {
    let inv = await inventoryModel.findById(req.params.id).populate("product");
    if (!inv) return res.status(404).send({ message: "id not found" });
    res.send(inv);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

router.post("/add_stock", async function (req, res) {
  let { product, quantity } = req.body;
  let q = parseQuantity(quantity);
  if (!product || q === null) return res.status(400).send({ message: "invalid payload" });

  let inv = await inventoryModel.findOneAndUpdate(
    { product: product },
    { $inc: { stock: q } },
    { new: true }
  ).populate("product");

  if (!inv) return res.status(404).send({ message: "inventory not found" });
  res.send(inv);
});

router.post("/remove_stock", async function (req, res) {
  let { product, quantity } = req.body;
  let q = parseQuantity(quantity);
  if (!product || q === null) return res.status(400).send({ message: "invalid payload" });

  let inv = await inventoryModel.findOneAndUpdate(
    { product: product, stock: { $gte: q } },
    { $inc: { stock: -q } },
    { new: true }
  ).populate("product");

  if (!inv) return res.status(400).send({ message: "insufficient stock or inventory not found" });
  res.send(inv);
});

router.post("/reservation", async function (req, res) {
  let { product, quantity } = req.body;
  let q = parseQuantity(quantity);
  if (!product || q === null) return res.status(400).send({ message: "invalid payload" });

  let inv = await inventoryModel.findOneAndUpdate(
    { product: product, stock: { $gte: q } },
    { $inc: { stock: -q, reserved: q } },
    { new: true }
  ).populate("product");

  if (!inv) return res.status(400).send({ message: "insufficient stock or inventory not found" });
  res.send(inv);
});

router.post("/sold", async function (req, res) {
  let { product, quantity } = req.body;
  let q = parseQuantity(quantity);
  if (!product || q === null) return res.status(400).send({ message: "invalid payload" });

  let inv = await inventoryModel.findOneAndUpdate(
    { product: product, reserved: { $gte: q } },
    { $inc: { reserved: -q, soldCount: q } },
    { new: true }
  ).populate("product");

  if (!inv) return res.status(400).send({ message: "insufficient reserved or inventory not found" });
  res.send(inv);
});

module.exports = router;

