const { S3FileUpload } = require("../models");

const getFileByNameRepo = async(fileName) => {
  return await S3FileUpload.findOne({
    where: { fileName, isDeleted: false },
  });
};

const bulkCreateFilesRepo = async(filesData) => {
  return await S3FileUpload.bulkCreate(filesData);
};

const deleteFileRepo = async(id) => {
  await S3FileUpload.update(
    { isDeleted: true },
    { where: { id } },
  );
};

module.exports = {
  getFileByNameRepo,
  deleteFileRepo,
  bulkCreateFilesRepo,
};


// const getAllFilesRepo = async () => {
//   return await S3FileUpload.findAll({
//     where: { isDeleted: false },
//   });
// };

// const createNewFileRepo = async (data) => {
//   return await S3FileUpload.create(data);
// };