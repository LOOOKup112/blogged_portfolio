function satisfiesUnlinkCondition(imageFromDB, data, updateableKeyName) {
  const unlinkCondition1 = imageFromDB && data.isDeleted;
  const unlinkCondition2 =
    imageFromDB &&
    !!data[updateableKeyName] &&
    data[updateableKeyName] != imageFromDB;
  return unlinkCondition1 || unlinkCondition2;
}

module.exports = { satisfiesUnlinkCondition };
