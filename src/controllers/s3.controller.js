const { SUCCESS_MESSAGES } = require("../constants/messages");
const { uploadFileToAwsService, getFileUrlFromAwsService, deleteFileFromAwsService } = require("../services/s3.service");
const generalResponse = require("../utils/generalResponse");
const { getOkResponse } = require("../utils/response");

// GET /:fileName
const getFileUrlFromAws = async (req, res, next) => {
  try {
    const fileUrl = await getFileUrlFromAwsService(req?.params?.fileName);
    return generalResponse(res, fileUrl, getOkResponse(SUCCESS_MESSAGES.AWS_FILE_RETRIEVE_SUCCESS));
  } catch (error) {
    next(error);
  }
};

const uploadFileToAws = async (req, res, next) => {
  try {
    const file = await uploadFileToAwsService(req?.files, req?.user?.id, req?.body?.folder);
    return generalResponse(res, file, getOkResponse(SUCCESS_MESSAGES.AWS_FILE_UPLOAD_SUCCESS));
  } catch (error) {
    next(error);
  }
};

// body { fileUrl }
const deleteFileFromAws = async (req, res, next) => {
  try {
    const { fileUrl } = req.body;
    await deleteFileFromAwsService(fileUrl);
    return generalResponse(res, null, getOkResponse(SUCCESS_MESSAGES.AWS_FILE_DELETE_SUCCESS));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFileUrlFromAws,
  uploadFileToAws,
  deleteFileFromAws,
};
