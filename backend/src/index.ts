import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import seedRouter from "./routers/seed";
import v0Router from "./routers/api_v0.route";
import v1Router from "./routers/api_v1.route";
import stressTestRouter from "./routers/stress_test.route";
import ytRouter from "./routers/yt_data_gen.route";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/seed", seedRouter);
app.use('/api/v0', v0Router);
app.use('/api/v1', v1Router);
app.use('/stress-test', stressTestRouter);
app.use('/yt', ytRouter);

app.get("/", (req, res) => {
  res.send("Hello World!!!");
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});