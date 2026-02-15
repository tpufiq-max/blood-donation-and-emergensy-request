import Stock from "../models/stockModel.js";
import StockHistory from "../models/stockHistoryModel.js";

// Get all stock
export const getStock = async (req, res) => {
  try {
    const stock = await Stock.find();
    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: "Error fetching stock" });
  }
};

// Add new blood group entry
export const addStock = async (req, res) => {
  try {
    const { bloodGroup, availableUnits } = req.body;

    const exists = await Stock.findOne({ bloodGroup });
    if (exists) return res.status(400).json({ message: "Stock entry already exists" });

    const stock = await Stock.create({ bloodGroup, availableUnits });

    res.status(201).json(stock);
  } catch (error) {
    res.status(500).json({ message: "Error adding stock" });
  }
};

// Increment stock units
export const incrementStock = async (req, res) => {
  try {
    const { units } = req.body;
    const stock = await Stock.findById(req.params.id);

    if (!stock) return res.status(404).json({ message: "Stock not found" });

    const previous = stock.availableUnits;
    stock.availableUnits += units;
    await stock.save();

    await StockHistory.create({
      bloodGroup: stock.bloodGroup,
      change: units,
      previous,
      newAmount: stock.availableUnits,
      action: "increment"
    });

    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: "Error incrementing stock" });
  }
};

// Decrement stock (used when approving blood requests)
export const decrementStock = async (req, res) => {
  try {
    const { units } = req.body;
    const stock = await Stock.findById(req.params.id);

    if (!stock) return res.status(404).json({ message: "Stock not found" });

    if (stock.availableUnits < units) {
      return res.status(400).json({ message: "Not enough stock available" });
    }

    const previous = stock.availableUnits;
    stock.availableUnits -= units;
    await stock.save();

    await StockHistory.create({
      bloodGroup: stock.bloodGroup,
      change: -units,
      previous,
      newAmount: stock.availableUnits,
      action: "decrement"
    });

    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: "Error decrementing stock" });
  }
};

// Get stock history
export const getStockHistory = async (req, res) => {
  try {
    const history = await StockHistory.find().sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: "Error fetching stock history" });
  }
};
