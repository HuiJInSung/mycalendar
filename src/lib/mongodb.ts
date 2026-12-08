import mongoose from "mongoose";

// 開發模式熱重載時會重新執行模組，把連線快取在 globalThis 避免一直開新連線
const globalForMongoose = globalThis as unknown as {
  mongooseConn?: Promise<typeof mongoose>;
};

export function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("缺少 MONGODB_URI，請在 .env.local 設定 MongoDB 連線字串。");
  if (!globalForMongoose.mongooseConn) {
    globalForMongoose.mongooseConn = mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch((err) => {
      globalForMongoose.mongooseConn = undefined; // 失敗就清掉，下次請求重試
      throw err;
    });
  }
  return globalForMongoose.mongooseConn;
}
