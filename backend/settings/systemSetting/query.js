const path = require('path')
const fs = require('fs')
// const deleteS3UploadImage = require("../helpers/DeleteS3Uploads");
const systemSettingModel = require('./model')

const { handleFileDetachment } = require('../../utils/files')
const { satisfiesUnlinkCondition } = require('../../utils/satisfiesUnlinkCondition')

async function create(data) {
	const newSetting = new systemSettingModel()
	const mappedSetting = mapSetting(newSetting, data)
	const createdSetting = await mappedSetting.save()
	return createdSetting
}

async function update(id, data) {
	const done = await systemSettingModel.findById(id)
	if (!done) throw 'Setting not found'

	const imageFromDB = done.file
	const mappedSetting = mapSetting(done, data)
	const updatedSetting = await mappedSetting.save()

	if (satisfiesUnlinkCondition(imageFromDB, updatedSetting, 'file')) {
    await handleFileDetachment([imageFromDB])
	}

	return {
		message: 'System Setting updated successfully',
		payload: updatedSetting,
	}
}

async function get(aggregationPipeline) {
	return systemSettingModel.aggregate(aggregationPipeline)
}

async function remove(id) {
	const done = await systemSettingModel.findByIdAndDelete(id)
	if (!done) throw 'Id not found'
	const imageFromDB = done.file
	if (imageFromDB) {
		let filepath = path.join(process.cwd(), `uploads/images/setting/${imageFromDB.split('setting/')[1]}`)
		try {
			await fs.promises.unlink(filepath)
		} catch (error) {
			return {
				message: 'System setting deleted successfully but error in deleting image',
				payload: done,
			}
		}
	}
	return done
}

async function createSubSetting(settingId, data) {
    const setting = await systemSettingModel.findById(settingId);
    if (!setting) throw "Setting not found";
    const mappedData = mapSubSetting({}, data);
		setting.subSetting.push(mappedData)
	return setting.save()
}

async function updateSubSetting(settingId, subSettingId, data) {
    const setting = await systemSettingModel.findById(settingId);
    if (!setting) throw "Setting not found";
    const subSettingIndex = setting.subSetting.findIndex(
      (subSetting) => subSetting._id.toString() === subSettingId.toString()
    );
    if (subSettingIndex < 0) throw "Sub setting not found";
    const imageFromDB = setting.subSetting[subSettingIndex].file;
    const mappedData = mapSubSetting(setting.subSetting[subSettingIndex], data);
      setting.subSetting[subSettingIndex] = mappedData;
      const savedData = await setting.save();
      if (satisfiesUnlinkCondition(imageFromDB, mappedData, "file")) {
        try {
          await handleFileDetachment([imageFromDB])
          return {
            message: "Subsetting updated successfully",
            payload: savedData,
          };
        } catch (error) {
          return {
            message:
              "Subsetting updated successfully but error in deleting file",
            payload: savedData,
          };
        }
      }
      return {
        message: "Subsetting updated successfully",
        payload: savedData,
      };
    
}

async function deleteSubSetting(settingId, subSettingId) {
    const setting = await systemSettingModel.findById(settingId);
    if (!setting) throw new Error("Setting not found");

    const subSettingIndex = setting.subSetting.findIndex(
      (subSetting) => subSetting._id.toString() === subSettingId.toString()
    );
    if (subSettingIndex < 0) throw new Error("Sub setting not found");

    const imageFromDB = setting.subSetting[subSettingIndex].file;
    const filteredSubSettings = setting.subSetting.filter(
      (subSetting) => subSetting._id.toString() !== subSettingId.toString()
    );

    setting.subSetting = filteredSubSettings;
    const updatedData = await setting.save();

    if (imageFromDB) {
      try {
        // await deleteS3UploadImage(imageFromDB);

        return {
          message: "Subsetting deleted successfully",
          payload: updatedData,
        };
      } catch (error) {
        return {
          message:
            "Subsetting deleted successfully but error  in deleting file",
          payload: updatedData,
        };
      }
    }

    return {
      message: "Subsetting deleted successfully",
      payload: updatedData,
    };
}

function mapSubSetting(model, data) {
  if (data.title) model.title = data.title;
  if (data.slug) model.slug = data.slug;
  if (data.description) model.description = data.description;
  if (data.file) model.file = data.file;
  if (data.link) model.link = data.link;
  if (data.detail) model.detail = data.detail;
  return model;
}

function mapSetting(model, data) {
	if (data.title) model.title = data.title
	if (data.slug) model.slug = data.slug
	if (data.description) model.description = data.description
	if (data.type) model.type = data.type
	if (data.file) model.file = data.file
	if (data.value) model.value = data.value

	return model
}

module.exports = {
	create,
	update,
	get,
	remove,
	createSubSetting,
	updateSubSetting,
	deleteSubSetting,
}
