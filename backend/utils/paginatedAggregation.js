function paginatedAggregation(pageNumber, pageSize, extraPipeline, options) {
	const {
	extraSkip= 0,
	// extraLimit= 0
	} = options || {}
	if (!pageNumber || !pageSize) {
		return []
	}
	const skip = (pageNumber - 1) * pageSize + extraSkip
	if (extraPipeline) {
		return [
			{
				$facet: {
					paginatedResults: [...extraPipeline, { $skip: skip }, { $limit: pageSize }],
					totalCount: [{ $count: 'total' }],
				},
			},
			{
				$project: {
					paginatedResults: 1,
					// Handle the case where totalCount might be empty
					totalCount: { $ifNull: [{ $arrayElemAt: ['$totalCount.total', 0] }, 0] },
				},
			},
			{
				$project: {
					hasNext: {
						$cond: {
							if: { $gt: ['$totalCount', (pageSize * pageNumber) + extraSkip] },
							then: true,
							else: false,
						},
					},
					hasPrevious: {
						$cond: {
							if: { $gt: [pageNumber, 1] },
							then: true,
							else: false,
						},
					},
					paginatedResults: 1,
					totalCount: 1,
				},
			},
			{
				$addFields: {
					page: pageNumber,
					pageSize: pageSize,
				},
			},
		]

		// [
		// 	{
		// 		$facet: {
		// 			paginatedResults: [...extraPipeline,{ $skip: skip }, { $limit: pageSize }],
		// 			totalCount: [{ $count: 'total' }],
		// 		},
		// 	},
		// 	{
		// 		$unwind: '$totalCount',
		// 	},
		// 	{
		// 		$project: {
		// 			hasNext: {
		// 				$cond: {
		// 					if: { $gt: ['$totalCount.total', pageSize * pageNumber] },
		// 					then: true,
		// 					else: false,
		// 				},
		// 			},
		// 			hasPrevious: {
		// 				$cond: {
		// 					if: { $gt: [pageNumber, 1] },
		// 					then: true,
		// 					else: false,
		// 				},
		// 			},

		// 			paginatedResults: 1,
		// 			totalCount: '$totalCount.total',
		// 		},
		// 	},
		// 	{
		// 		$addFields: {
		// 			page: pageNumber,
		// 			size: pageSize,
		// 		},
		// 	},
		// ]
	}

	return [
		{
			$facet: {
				paginatedResults: [{ $skip: skip }, { $limit: pageSize }],
				totalCount: [{ $count: 'total' }],
			},
		},
		{
			$project: {
				paginatedResults: 1,
				// Handle the case where totalCount might be empty
				totalCount: { $ifNull: [{ $arrayElemAt: ['$totalCount.total', 0] }, 0] },
			},
		},
		{
			$project: {
				hasNext: {
					$cond: {
						if: { $gt: ['$totalCount', (pageSize * pageNumber) + extraSkip] },
						then: true,
						else: false,
					},
				},
				hasPrevious: {
					$cond: {
						if: { $gt: [pageNumber, 1] },
						then: true,
						else: false,
					},
				},
				paginatedResults: 1,
				totalCount: 1,
			},
		},
		{
			$addFields: {
				page: pageNumber,
				pageSize: pageSize,
			},
		},
	]
}

function finalAggregatedData(data){
  return data?.length? data[0]: data
}

module.exports = {
	paginatedAggregation,
	finalAggregatedData
}
