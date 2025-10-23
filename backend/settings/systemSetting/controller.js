const { handleFileAttachment, handleFileDetachment } = require("../../utils/files");
const { successMessage } = require("../../utils/messageHandler");
const { normalizeGETConditionToQuery, appendGETConditionToCondition, appendExactMatchCondition } = require("../../utils/normalizeGETConditionToQuery");
const { paginatedAggregation } = require("../../utils/paginatedAggregation");
const { generateResponse } = require("../../utils/responseParser");
const { getParticularSettingAggregation, UISettingSummaryAggregation } = require("../helpers/getSettingAggregation");
const {
  create,
  update,
  get,
  remove,
  createSubSetting: createSubSettingQuery,
  updateSubSetting: updateSubSettingQuery,
  deleteSubSetting: deleteSubSettingQuery,
} = require("./query");

function organizeSetting(setting) {
  return {
    _id: setting._id,
    title: setting.title,
    slug: setting.slug,
    description: setting.description,
    type: setting.type,
    value: setting.value || null,
    file: setting.file || null,
    subSetting: setting.subSetting,
  };
}

async function createSystemSetting(req, res, next) {
	let { body: data, uploadedFiles } = req
	const dataWithPhotos = handleFileAttachment(req, data, {
			attachmentKey: { file: 'file' },
			constraints: { file: 0},
		})
  try {
    await create(dataWithPhotos);
    return res.send('Setting created successfully')
  } catch (error) {
    handleFileDetachment(uploadedFiles)
    next(error);
  }
}

async function updateSystemSetting(req, res, next) {
  let { body: data, uploadedFiles, params } = req
	const dataWithPhotos = handleFileAttachment(req, data, {
			attachmentKey: { file: 'file' },
			constraints: { file: 0},
		})

  try {
    await update(params.id, dataWithPhotos);
    return res.send('system setting updated successfully');
  } catch (error) {
    handleFileDetachment(uploadedFiles)
    next(error);
  }
}

async function getAllSystemSetting(req, res, next) {
  const {page,size, GETConditions}=req.query
  const condition = {}
  const {regexMatchQuery, conditionExactMatchQuery}=normalizeGETConditionToQuery(GETConditions, [])
  const finalCondition= appendGETConditionToCondition(regexMatchQuery, appendExactMatchCondition(conditionExactMatchQuery,condition))
  try {
    const data = await get([
      { $match: {...finalCondition} },
      {
        $replaceRoot: {
          newRoot: {
            _id: "$_id",
            title: "$title",
            slug: "$slug",
            description: "$description",
            type: "$type",
            value: {
              $ifNull: ["$value", null],
            },
            file: {
              $ifNull: ["$file", null],
            },
            subSetting: "$subSetting",
          },
        },
      },
      ...paginatedAggregation(parseInt(page), parseInt(size))
    ]);
    return res
      .json(generateResponse(successMessage.fetchSuccess(`setting list`),page && size? data[0]: data));
  } catch (error) {
    next(error);
  }
}

async function deleteSystemSetting(req, res, next) {
  const id = req.params.id;
  if (!id) return next("Please enter deletion id");
  try {
    const data = await remove(id);
    return res.json({
      message: data.message || "System Settings deleted successfully",
      payload: data.payload || data,
    });
  } catch (error) {
    next(error);
  }
}

async function getParticularSetting(req, res, next) {
  try {
    const data = await get(getParticularSettingAggregation(req.params?.id || req.body?.id));
    return res
      .status(201)
      .json({ message: "Settings fetched successfully", payload: data[0] });
  } catch (error) {
    next(error);
  }
}

async function updateSubSetting(req, res, next) {
  const settingId = req.body.settingId;
  const subSettingId = req.params.id;
  if (!settingId && !subSettingId)
    return next(
      "Please specify setting Id and subSetting either one or both are missing "
    );
  const data = req.body;
	const dataWithPhotos = handleFileAttachment(req, data, {
			attachmentKey: { file: 'file' },
			constraints: { file: 0},
		})
  try {
    const updatedSetting = await updateSubSettingQuery(
      settingId,
      subSettingId,
      dataWithPhotos
    );
    res.send(updatedSetting);
  } catch (error) {
    next(error);
  }
}

async function deleteSubSetting(req, res, next) {
  const settingId = req.body.settingId;
  const subSettingId = req.params.id;
  if (!settingId && !subSettingId)
    return next(
      "Please specify setting Id and subSetting either one or both are missing "
    );
  try {
    const data = await deleteSubSettingQuery(settingId, subSettingId);
    return res.json({ ...data, payload: organizeSetting(data.payload) });
  } catch (error) {
    next(error);
  }
}
async function createSubSetting(req, res, next) {
  let { body: data, uploadedFiles } = req
	const dataWithPhotos = handleFileAttachment(req, data, {
			attachmentKey: { file: 'file' },
			constraints: { file: 0},
		})

  try {
    const setting = await createSubSettingQuery(dataWithPhotos.settingId, dataWithPhotos);
    return res.json(generateResponse(successMessage.postSuccess(`System Setting`), organizeSetting(setting)))
  } catch (error) {
    handleFileDetachment(uploadedFiles)
    next(error);
  }
}
async function getSummary(_,res,next){
  try {
    const summary = await get(UISettingSummaryAggregation())
    return res.json(generateResponse(successMessage.fetchSuccess(`UI Setting summary`), summary[0]))
  } catch (error) {
    next(error)
  }
}
module.exports = {
  createSystemSetting,
  updateSystemSetting,
  getAllSystemSetting,
  deleteSystemSetting,
  getSummary,
  getParticularSetting,
  createSubSetting,
  updateSubSetting,
  deleteSubSetting,
};
