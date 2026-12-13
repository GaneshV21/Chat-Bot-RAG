
import { Schema, model, InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    token: {
      type: String,
      default: "",
      select: false,
    },
  },
  { timestamps: true }
);

export type UserType = InferSchemaType<typeof userSchema>;

const User = model("User", userSchema);

export default User;
