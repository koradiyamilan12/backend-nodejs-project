const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { v4: uuidv4 } = require("uuid");
const { getFileByNameRepo, deleteFileRepo,
  bulkCreateFilesRepo } = require("../repository/s3Repository");
const { AwsUploadError, BadRequestError, NotFoundError } = require("../utils/errors");
const { ERROR_MESSAGES } = require("../constants/messages");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const uploadFileToAwsService = async (files, userId, folder) => {
  if (!files || !Array.isArray(files) || files.length === 0) {
    throw new BadRequestError(ERROR_MESSAGES.FILE_AND_FILE_NAME_REQUIRED);
  }

  const folderPath = folder ? `${folder}/` : "";
  const uploadedFiles = [];

  try {
    for (const file of files) {
      const fileName = `${uuidv4()}_${file.originalname}`;

      const params = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: `${folderPath}${fileName}`,
        Body: file.buffer,
        ContentType: file.mimetype,
      };

      await s3.send(new PutObjectCommand(params));

      const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${folderPath}${fileName}`;

      uploadedFiles.push({
        fileName, fileUrl, userId,
      });
    }

    const savedFiles = await bulkCreateFilesRepo(uploadedFiles);

    return savedFiles;
  } catch (error) {
    throw new AwsUploadError(ERROR_MESSAGES.AWS_UPLOAD_ERROR, error);
  }
};

const getFileUrlFromAwsService = async (fileName, expireTime = 60) => {
  if (!fileName) {
    throw new BadRequestError(ERROR_MESSAGES.INVALID_FILE_NAME);
  }

  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: fileName,
  };

  const command = new GetObjectCommand(params);

  const fileUrl = await getSignedUrl(s3, command, { expiresIn: expireTime });

  const fileRecord = await getFileByNameRepo(fileName);
  if (!fileRecord) {
    throw new NotFoundError(ERROR_MESSAGES.FILE_NOT_FOUND);
  }

  return {
    fileName: fileRecord.fileName,
    fileUrl,
    userId: fileRecord.userId,
  };
};

const deleteFileFromAwsService = async (fileUrl) => {
  if (!fileUrl) {
    throw new BadRequestError(ERROR_MESSAGES.AWS_INVALID_FILE_URL);
  }

  const key = fileUrl.split(".amazonaws.com/")[1];
  const fileName = key.includes("/") ? key.split("/").pop() : key;

  const fileRecord = await getFileByNameRepo(fileName);

  if (!fileRecord) throw new NotFoundError(ERROR_MESSAGES.FILE_NOT_FOUND);

  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
  };

  try {
    await s3.send(new DeleteObjectCommand(params));
    await deleteFileRepo(fileRecord.id);
  } catch (error) {
    throw new AwsUploadError(ERROR_MESSAGES.AWS_FILE_DELETE_ERROR, error);
  }
};

module.exports = {
  uploadFileToAwsService,
  getFileUrlFromAwsService,
  deleteFileFromAwsService,
};
