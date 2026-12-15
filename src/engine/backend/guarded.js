import classifyError from "../errors/classifyError";

export default async function guarded(request) {
  try {
    return await request();
  } catch (error) {
    throw classifyError(error);
  }
}
