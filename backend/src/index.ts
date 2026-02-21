import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import seedRouter from "./routers/seed";
import v0Router from "./routers/api_v0.route";
import stressTestRouter from "./routers/stress_test.route";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/seed", seedRouter);
app.use('/get', v0Router);
app.use('/stress-test', stressTestRouter);

app.get("/", (req, res) => {
  res.send("Hello World!!!");
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});