
import {
    useEffect,
    useMemo,
    useState,
} from "react";

import axios from "axios";

import API_BASE_URL from "../../config";

import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import { toast } from "react-toastify";
import { RotateCcw } from "lucide-react";

const getLoggedInUser = () => {
    try {
        const storedUser =
            localStorage.getItem("user");

        if (!storedUser) {
            return {
                userId: null,
                userName: "UNKNOWN",
            };
        }

        const user =
            JSON.parse(storedUser);

        return {
            userId:
                user.user_id ||
                user.id ||
                user.employee_id ||
                null,

            userName:
                user.full_name ||
                user.username ||
                user.name ||
                "UNKNOWN",
        };
    } catch (error) {
        console.error(
            "Unable to read logged-in user:",
            error
        );

        return {
            userId: null,
            userName: "UNKNOWN",
        };
    }
};

const ToolInterlockPage = () => {
    const queryClient =
        useQueryClient();

    const [
        selectedLineId,
        setSelectedLineId,
    ] = useState("");

    const [
        searchText,
        setSearchText,
    ] = useState("");

    const [
        showReasonModal,
        setShowReasonModal,
    ] = useState(false);

    const [
        selectedTool,
        setSelectedTool,
    ] = useState(null);

    const [
        bypassReason,
        setBypassReason,
    ] = useState("");

    const [
        showBulkReasonModal,
        setShowBulkReasonModal,
    ] = useState(false);

    const [
        bulkReason,
        setBulkReason,
    ] = useState("");

    const [
        pageReady,
        setPageReady,
    ] = useState(false);

    useEffect(() => {
        const animationFrame =
            requestAnimationFrame(() => {
                setPageReady(true);
            });

        return () => {
            cancelAnimationFrame(
                animationFrame
            );
        };
    }, []);

    /* =====================================================
       HELPERS
    ===================================================== */

    const isToolBypassed = (tool) => {
        return (
            tool?.is_bypassed === true ||
            tool?.is_bypassed === 1 ||
            tool?.is_bypassed === "1" ||
            tool?.is_bypassed === "true"
        );
    };

    const normalizeStageNumbers = (
        stageNumbers
    ) => {
        if (!Array.isArray(stageNumbers)) {
            return [];
        }

        return [...stageNumbers]
            .filter(
                (stageNo) =>
                    stageNo !== null &&
                    stageNo !== undefined &&
                    stageNo !== ""
            )
            .map((stageNo) =>
                Number(stageNo)
            )
            .filter((stageNo) =>
                Number.isFinite(stageNo)
            )
            .sort((a, b) => a - b);
    };

    const getBackendError = (
        error,
        fallback
    ) => {
        return (
            error?.response?.data?.error ||
            error?.response?.data?.message ||
            error?.message ||
            fallback
        );
    };

    /* =====================================================
       FETCH LINES
    ===================================================== */

    const {
        data: lines = [],
        isLoading: loadingLines,
    } = useQuery({
        queryKey: ["lines"],

        queryFn: async () => {
            const response =
                await axios.get(
                    `${API_BASE_URL}/api/lines`
                );

            const responseData =
                response.data;

            if (Array.isArray(responseData)) {
                return responseData;
            }

            if (
                Array.isArray(
                    responseData?.data
                )
            ) {
                return responseData.data;
            }

            if (
                Array.isArray(
                    responseData?.lines
                )
            ) {
                return responseData.lines;
            }

            return [];
        },
    });

    /* =====================================================
       FETCH TOOLS FOR SELECTED LINE
    ===================================================== */

    const {
        data: tools = [],
        isLoading: loadingTools,
        isFetching: fetchingTools,
        error: toolsError,
    } = useQuery({
        queryKey: [
            "tool-interlocks-by-line",
            selectedLineId,
        ],

        enabled: Boolean(selectedLineId),

        queryFn: async () => {
            const response =
                await axios.get(
                    `${API_BASE_URL}/api/tool-interlocks`,
                    {
                        params: {
                            line_id:
                                selectedLineId,
                        },
                    }
                );

            const responseData =
                response.data;

            const toolList =
                Array.isArray(responseData)
                    ? responseData
                    : Array.isArray(
                        responseData?.data
                    )
                        ? responseData.data
                        : [];

            return toolList.map(
                (tool) => {
                    const stageNumbers =
                        normalizeStageNumbers(
                            tool.stage_nos
                        );

                    return {
                        ...tool,

                        stage_nos:
                            stageNumbers,

                        first_stage_no:
                            stageNumbers.length > 0
                                ? stageNumbers[0]
                                : Number.MAX_SAFE_INTEGER,

                        mqtt_topics:
                            stageNumbers.map(
                                (stageNo) =>
                                    `ST${stageNo}_GunInterlock`
                            ),
                    };
                }
            );
        },
    });

    /* =====================================================
       SORT AND FILTER TOOLS
  
       Sorting rule:
       1. Lowest mapped stage number
       2. Tool code
    ===================================================== */

    const filteredTools = useMemo(() => {
        const normalizedSearch =
            searchText
                .trim()
                .toLowerCase();

        const sortedTools =
            [...tools].sort(
                (firstTool, secondTool) => {
                    const firstStage =
                        Number(
                            firstTool.first_stage_no ??
                            Number.MAX_SAFE_INTEGER
                        );

                    const secondStage =
                        Number(
                            secondTool.first_stage_no ??
                            Number.MAX_SAFE_INTEGER
                        );

                    if (
                        firstStage !== secondStage
                    ) {
                        return (
                            firstStage -
                            secondStage
                        );
                    }

                    return String(
                        firstTool.tool_code || ""
                    ).localeCompare(
                        String(
                            secondTool.tool_code ||
                            ""
                        ),
                        undefined,
                        {
                            numeric: true,
                            sensitivity: "base",
                        }
                    );
                }
            );

        if (!normalizedSearch) {
            return sortedTools;
        }

        return sortedTools.filter(
            (tool) => {
                const searchableValues = [
                    tool.tool_code,
                    tool.tool_type,
                    tool.make,
                    tool.model,
                    tool.protocol,
                    tool.ip_address,
                    ...(tool.stage_nos || []),
                    ...(tool.stage_names || []),
                    ...(tool.mqtt_topics || []),
                ];

                return searchableValues
                    .filter(
                        (value) =>
                            value !== null &&
                            value !== undefined
                    )
                    .some((value) =>
                        String(value)
                            .toLowerCase()
                            .includes(
                                normalizedSearch
                            )
                    );
            }
        );
    }, [
        tools,
        searchText,
    ]);

    /* =====================================================
       SINGLE TOOL TOGGLE
    ===================================================== */

    const toggleMutation =
        useMutation({
            mutationFn: async ({
                tool,
                nextValue,
                reason,
            }) => {
                const loggedInUser =
                    getLoggedInUser();

                const response =
                    await axios.patch(
                        `${API_BASE_URL}/api/tool-interlocks/${tool.tool_id}/status`,
                        {
                            line_id:
                                selectedLineId,

                            is_bypassed:
                                nextValue,

                            reason:
                                nextValue
                                    ? reason
                                    : "Tool interlock restored",

                            updated_by:
                                loggedInUser.userName,

                            updated_by_id:
                                loggedInUser.userId,
                        }
                    );

                return {
                    response:
                        response.data,
                    tool,
                    nextValue,
                };
            },

            onSuccess: ({
                response,
                tool,
                nextValue,
            }) => {
                toast.success(
                    response?.message ||
                    `${tool.tool_code} ${nextValue
                        ? "bypass ON"
                        : "interlock ON"
                    } successfully.`
                );

                queryClient.invalidateQueries({
                    queryKey: [
                        "tool-interlocks-by-line",
                        selectedLineId,
                    ],
                });
            },

            onError: (error) => {
                toast.error(
                    getBackendError(
                        error,
                        "Unable to update tool interlock status."
                    )
                );

                queryClient.invalidateQueries({
                    queryKey: [
                        "tool-interlocks-by-line",
                        selectedLineId,
                    ],
                });
            },
        });

    /* =====================================================
       BULK TOOL UPDATE
  
       Existing single-tool API is called sequentially.
    ===================================================== */

    const bulkMutation =
        useMutation({
            mutationFn: async ({
                nextValue,
                reason,
            }) => {
                const toolsToUpdate =
                    tools.filter(
                        (tool) =>
                            Array.isArray(
                                tool.stage_nos
                            ) &&
                            tool.stage_nos.length >
                            0 &&
                            isToolBypassed(
                                tool
                            ) !== nextValue
                    );

                const failedTools = [];
                let updatedCount = 0;

                for (
                    const tool of
                    toolsToUpdate
                ) {
                    try {
                        const loggedInUser =
                            getLoggedInUser();

                        await axios.patch(
                            `${API_BASE_URL}/api/tool-interlocks/${tool.tool_id}/status`,
                            {
                                line_id:
                                    selectedLineId,

                                is_bypassed:
                                    nextValue,

                                reason:
                                    nextValue
                                        ? reason
                                        : "Bulk tool interlock restored",

                                updated_by:
                                    loggedInUser.userName,

                                updated_by_id:
                                    loggedInUser.userId,
                            }
                        );

                        updatedCount += 1;
                    } catch (error) {
                        failedTools.push({
                            tool_code:
                                tool.tool_code,

                            error:
                                getBackendError(
                                    error,
                                    "Update failed"
                                ),
                        });
                    }
                }

                return {
                    nextValue,
                    updatedCount,
                    failedTools,
                    requestedCount:
                        toolsToUpdate.length,
                };
            },

            onSuccess: ({
                nextValue,
                updatedCount,
                failedTools,
                requestedCount,
            }) => {
                if (requestedCount === 0) {
                    toast.info(
                        "All tools are already in the selected state."
                    );
                } else if (
                    failedTools.length > 0
                ) {
                    toast.warning(
                        `${updatedCount} tool(s) updated. ${failedTools.length} tool(s) failed.`
                    );
                } else {
                    toast.success(
                        nextValue
                            ? "All mapped tools bypassed successfully."
                            : "All mapped tools interlocked successfully."
                    );
                }

                queryClient.invalidateQueries({
                    queryKey: [
                        "tool-interlocks-by-line",
                        selectedLineId,
                    ],
                });
            },

            onError: (error) => {
                toast.error(
                    getBackendError(
                        error,
                        "Bulk tool update failed."
                    )
                );

                queryClient.invalidateQueries({
                    queryKey: [
                        "tool-interlocks-by-line",
                        selectedLineId,
                    ],
                });
            },
        });

    /* =====================================================
       HANDLERS
    ===================================================== */

    const handleToggle = (
        tool
    ) => {
        const currentValue =
            isToolBypassed(tool);

        const nextValue =
            !currentValue;

        /*
          Bypass OFF:
          No reason modal required.
        */
        if (!nextValue) {
            toggleMutation.mutate({
                tool,
                nextValue: false,
                reason:
                    "Tool bypass disabled",
            });

            return;
        }

        /*
          Bypass ON:
          Reason is mandatory.
        */
        setSelectedTool(tool);
        setBypassReason("");
        setShowReasonModal(true);
    };

    const submitBypassReason =
        () => {
            if (
                !selectedTool
            ) {
                return;
            }

            if (
                !bypassReason.trim()
            ) {
                toast.error(
                    "Please enter bypass reason."
                );

                return;
            }

            toggleMutation.mutate({
                tool:
                    selectedTool,

                nextValue: true,

                reason:
                    bypassReason.trim(),
            });

            setShowReasonModal(false);
            setSelectedTool(null);
            setBypassReason("");
        };

    const handleBulkUpdate = (
        nextValue
    ) => {
        if (!selectedLineId) {
            toast.error(
                "Please select a line."
            );

            return;
        }

        if (!tools.length) {
            toast.error(
                "No tools found for the selected line."
            );

            return;
        }

        if (nextValue) {
            setBulkReason("");
            setShowBulkReasonModal(
                true
            );

            return;
        }

        bulkMutation.mutate({
            nextValue: false,
            reason:
                "Bulk tool bypass disabled",
        });
    };

    const submitBulkReason =
        () => {
            if (
                !bulkReason.trim()
            ) {
                toast.error(
                    "Please enter bulk bypass reason."
                );

                return;
            }

            bulkMutation.mutate({
                nextValue: true,
                reason:
                    bulkReason.trim(),
            });

            setShowBulkReasonModal(false);
            setBulkReason("");
        };

    const resetFilters = () => {
        setSelectedLineId("");
        setSearchText("");
        setSelectedTool(null);
        setBypassReason("");
        setBulkReason("");
        setShowReasonModal(false);
        setShowBulkReasonModal(false);
    };

    const isBulkProcessing =
        bulkMutation.isPending;

    /*
Initial loading should replace the table only when
there is no existing tool data.

Background fetching should keep the current rows
visible and show only a small loading indicator.
*/
    const showInitialLoader =
        loadingTools &&
        tools.length === 0;

    const showBackgroundRefresh =
        fetchingTools &&
        tools.length > 0;

    return (
        <div
            className={`container-fluid py-3 tool-interlock-page ${pageReady
                    ? "page-ready"
                    : ""
                }`}
        >
            <style>
                {`
                .tool-interlock-page {
    opacity: 0;
    transform: translateY(12px);
    transition:
        opacity 0.5s ease,
        transform 0.5s
            cubic-bezier(
                0.22,
                1,
                0.36,
                1
            );
}

.tool-interlock-page.page-ready {
    opacity: 1;
    transform: translateY(0);
}

.tool-page-header {
    opacity: 0;
    transform: translateY(-8px);
}

.tool-interlock-page.page-ready
.tool-page-header {
    animation:
        toolSectionEnter
        0.45s
        cubic-bezier(
            0.22,
            1,
            0.36,
            1
        )
        0.08s
        forwards;
}

.tool-page-table {
    position: relative;
    opacity: 0;
    transform: translateY(10px);
}

.tool-interlock-page.page-ready
.tool-page-table {
    animation:
        toolSectionEnter
        0.5s
        cubic-bezier(
            0.22,
            1,
            0.36,
            1
        )
        0.16s
        forwards;
}

@keyframes toolSectionEnter {
    from {
        opacity: 0;
        transform:
            translateY(10px);
    }

    to {
        opacity: 1;
        transform:
            translateY(0);
    }
}

.tool-row-enter {
    opacity: 0;
    transform: translateY(5px);
    animation:
        toolRowEnter
        0.32s
        ease
        forwards;
}

@keyframes toolRowEnter {
    from {
        opacity: 0;
        transform:
            translateY(5px);
    }

    to {
        opacity: 1;
        transform:
            translateY(0);
    }
}

.tool-loading-row {
    animation:
        toolLoadingFade
        0.35s
        ease
        forwards;
}

@keyframes toolLoadingFade {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

.tool-refresh-bar {
    position: absolute;
    z-index: 10;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    overflow: hidden;
    border-radius:
        16px 16px 0 0;
    background:
        rgba(
            220,
            53,
            69,
            0.12
        );
}

.tool-refresh-bar::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    width: 35%;
    border-radius: 999px;
    background: #dc3545;
    animation:
        toolRefreshProgress
        1.1s
        ease-in-out
        infinite;
}

@keyframes toolRefreshProgress {
    from {
        left: -35%;
    }

    to {
        left: 100%;
    }
}

.tool-modal-backdrop {
    animation:
        toolBackdropEnter
        0.25s
        ease
        forwards;
}

.tool-modal-content {
    opacity: 0;
    transform:
        translateY(14px)
        scale(0.985);
    animation:
        toolModalEnter
        0.32s
        cubic-bezier(
            0.22,
            1,
            0.36,
            1
        )
        forwards;
}

@keyframes toolBackdropEnter {
    from {
        background:
            rgba(
                0,
                0,
                0,
                0
            );
    }

    to {
        background:
            rgba(
                0,
                0,
                0,
                0.45
            );
    }
}

@keyframes toolModalEnter {
    from {
        opacity: 0;
        transform:
            translateY(14px)
            scale(0.985);
    }

    to {
        opacity: 1;
        transform:
            translateY(0)
            scale(1);
    }
}

@media (
    prefers-reduced-motion:
    reduce
) {
    .tool-interlock-page,
    .tool-page-header,
    .tool-page-table,
    .tool-row-enter,
    .tool-modal-backdrop,
    .tool-modal-content {
        opacity: 1;
        transform: none;
        animation: none;
        transition: none;
    }
}
          .hero-switch-btn {
            border: none;
            background: transparent;
            padding: 0;
            cursor: pointer;
          }

          .hero-switch-btn:disabled {
            cursor: not-allowed;
          }

          .hero-switch {
            width: 58px;
            height: 30px;
            border-radius: 999px;
            position: relative;
            display: inline-block;
            transition:
    background-color
        0.38s ease,
    opacity
        0.3s ease,
    box-shadow
        0.3s ease;
            background: #a1a1aa;
            box-shadow:
              inset 0 0 0 1px
              rgba(0, 0, 0, 0.08);
          }

          .hero-switch.on {
            background: #f32c1e;
          }

          .hero-switch.saving {
            opacity: 0.55;
            cursor: not-allowed;
          }

          .hero-switch-knob {
            width: 26px;
            height: 26px;
            background: #ffffff;
            border-radius: 50%;
            position: absolute;
            top: 2px;
            left: 2px;
            transition:
    left
        0.38s
        cubic-bezier(
            0.22,
            1,
            0.36,
            1
        ),
    transform
        0.38s ease;
            box-shadow:
              0 2px 8px
              rgba(0, 0, 0, 0.18);
          }

          .hero-switch.on
          .hero-switch-knob {
            left: 30px;
          }

          .status-pill {
            padding: 5px 12px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
            display: inline-block;
            white-space: nowrap;
          }

          .status-pill.on {
            background: #fee2e2;
            color: #b91c1c;
          }

          .status-pill.off {
            background: #dcfce7;
            color: #166534;
          }

          .tool-stage-pill {
            padding: 4px 9px;
            margin-right: 5px;
            margin-bottom: 3px;
            border-radius: 999px;
            background: #e8f1f7;
            color: #315d76;
            font-size: 11px;
            font-weight: 700;
            display: inline-block;
          }

          .tool-stage-pill.unmapped {
            background: #fee2e2;
            color: #b91c1c;
          }

          .tool-details-main {
            color: #243c4d;
            font-weight: 600;
          }

          .tool-details-sub {
            margin-top: 3px;
            color: #738593;
            font-size: 11px;
          }

          .table th {
            white-space: nowrap;
            font-size: 13px;
            font-weight: 700;
          }

          .table td {
            font-size: 13px;
            vertical-align: middle;
          }

          .tool-row-failed {
            background: #fff7f7;
          }

          .tool-publish-error {
            display: block;
            margin-top: 5px;
            color: #b91c1c;
            font-size: 10px;
            font-weight: 600;
          }
        `}
            </style>

            {/* ================= HEADER + FILTERS ================= */}

            <div
                className="card shadow-sm rounded-4 mb-2 mx-2 tool-page-header"
                style={{
                    borderLeft:
                        "5px solid #dc3545",
                    borderTop: 0,
                    borderRight: 0,
                    borderBottom: 0,
                }}
            >
                <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
                    <div>
                        <h4 className="fw-bold mb-1">
                            Tool Interlock Bypass
                            
                        </h4>
                    </div>

                    <div className="d-flex gap-2 flex-wrap align-items-center">
                        <select
                            className="form-control"
                            style={{
                                width: 220,
                            }}
                            value={
                                selectedLineId
                            }
                            onChange={(event) => {
                                setSelectedLineId(
                                    event.target.value
                                );

                                setSearchText("");
                            }}
                            disabled={
                                loadingLines ||
                                toggleMutation.isPending ||
                                isBulkProcessing
                            }
                        >
                            <option value="">
                                Select Line
                            </option>

                            {lines.map(
                                (line) => (
                                    <option
                                        key={
                                            line.line_id
                                        }
                                        value={
                                            line.line_id
                                        }
                                    >
                                        {line.line_name ||
                                            line.line_code ||
                                            `Line ${line.line_id}`}
                                    </option>
                                )
                            )}
                        </select>

                        <input
                            className="form-control"
                            placeholder="Search tool / type / stage"
                            style={{
                                width: 240,
                            }}
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(
                                    event.target.value
                                )
                            }
                            disabled={
                                !selectedLineId
                            }
                        />

                        <button
                            type="button"
                            className="btn btn-sm"
                            style={{
                                background:
                                    "#d3e7f3",
                            }}
                            onClick={
                                resetFilters
                            }
                            title="Reset"
                        >
                            <RotateCcw
                                size={14}
                            />
                        </button>

                        <button
                            type="button"
                            className="btn btn-warning btn-sm"
                            onClick={() =>
                                handleBulkUpdate(
                                    true
                                )
                            }
                            disabled={
                                !selectedLineId ||
                                !filteredTools.length ||
                                isBulkProcessing ||
                                toggleMutation.isPending
                            }
                        >
                            {isBulkProcessing
                                ? "Please wait..."
                                : "Bypass All ON"}
                        </button>

                        <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() =>
                                handleBulkUpdate(
                                    false
                                )
                            }
                            disabled={
                                !selectedLineId ||
                                !filteredTools.length ||
                                isBulkProcessing ||
                                toggleMutation.isPending
                            }
                        >
                            {isBulkProcessing
                                ? "Please wait..."
                                : "Bypass All OFF"}
                        </button>
                    </div>
                </div>
            </div>

            {/* ================= BACKEND ERROR ================= */}

            {toolsError && (
                <div className="alert alert-danger mx-2 mt-3 mb-0">
                    {getBackendError(
                        toolsError,
                        "Unable to fetch tools for the selected line."
                    )}
                </div>
            )}

            {/* ================= TABLE ================= */}

            <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2 tool-page-table">
                {showBackgroundRefresh && (
                    <div
                        className="tool-refresh-bar"
                        aria-label="Refreshing tool statuses"
                    />
                )}
                <table className="table table-bordered align-middle mb-0">
                    <thead className="border-bottom">
                        <tr className="text-muted">
                            <th>Sr</th>

                            <th>
                                Tool Name
                            </th>

                            <th>
                                Tool Type
                            </th>

                            <th>Status</th>

                            <th className="text-center">
                                Toggle
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {showInitialLoader && (
                            <tr className="tool-loading-row">
                                <td
                                    colSpan="7"
                                    className="text-center py-4"
                                >
                                    Loading tools...
                                </td>
                            </tr>
                        )}

                        {!showInitialLoader &&
                            filteredTools.map(
                                (tool, index) => {
                                    const isBypassed =
                                        isToolBypassed(
                                            tool
                                        );

                                    const isSaving =
                                        toggleMutation.isPending &&
                                        toggleMutation
                                            .variables
                                            ?.tool
                                            ?.tool_id ===
                                        tool.tool_id;

                                    const stageNumbers =
                                        normalizeStageNumbers(
                                            tool.stage_nos
                                        );

                                    const hasStages =
                                        stageNumbers.length >
                                        0;

                                    const publishFailed =
                                        String(
                                            tool.publish_status ||
                                            ""
                                        ).toUpperCase() ===
                                        "FAILED";

                                    return (
                                        <tr
                                            key={
                                                tool.tool_id
                                            }
                                            className={
                                                publishFailed
                                                    ? "tool-row-failed"
                                                    : ""
                                            }
                                        >
                                            <td>
                                                {index + 1}
                                            </td>

                            
                                            <td className="fw-semibold">
                                                {tool.tool_code ||
                                                    "-"}
                                            </td>

                                            <td>
                                                {tool.tool_type ||
                                                    "-"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`status-pill ${isBypassed
                                                        ? "on"
                                                        : "off"
                                                        }`}
                                                >
                                                    {isBypassed
                                                        ? "BYPASS ON"
                                                        : "INTERLOCK ON"}
                                                </span>

                                                {publishFailed && (
                                                    <span className="tool-publish-error">
                                                        {tool.last_publish_error ||
                                                            "MQTT publish failed"}
                                                    </span>
                                                )}
                                            </td>

                                            <td className="text-center">
                                                <button
                                                    type="button"
                                                    className="hero-switch-btn"
                                                    onClick={() =>
                                                        handleToggle(
                                                            tool
                                                        )
                                                    }
                                                    disabled={
                                                        isSaving ||
                                                        isBulkProcessing ||
                                                        !hasStages
                                                    }
                                                    title={
                                                        isBypassed
                                                            ? "Turn bypass off"
                                                            : "Turn bypass on"
                                                    }
                                                >
                                                    <span
                                                        className={`hero-switch ${isBypassed
                                                            ? "on"
                                                            : ""
                                                            } ${isSaving
                                                                ? "saving"
                                                                : ""
                                                            }`}
                                                    >
                                                        <span className="hero-switch-knob" />
                                                    </span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                }
                            )}

                        {!loadingTools &&
                            !fetchingTools &&
                            selectedLineId &&
                            filteredTools.length ===
                            0 && (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="text-center text-muted py-4"
                                    >
                                        No tools found for
                                        the selected line.
                                    </td>
                                </tr>
                            )}

                        {!loadingTools &&
                            !fetchingTools &&
                            !selectedLineId && (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="text-center text-muted py-4"
                                    >
                                        Please select line
                                        to view tool
                                        interlock controls.
                                    </td>
                                </tr>
                            )}
                    </tbody>
                </table>
            </div>

            {/* ================= SINGLE BYPASS REASON MODAL ================= */}

            {showReasonModal && (
                <div
                    className="modal fade show"
                    style={{
                        display: "block",
                        background:
                            "rgba(0,0,0,0.45)",
                    }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4">
                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title">
                                        Bypass Tool
                                    </h5>

                                    <div className="small text-muted mt-1">
                                        Tool:{" "}
                                        {selectedTool?.tool_code ||
                                            "-"}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => {
                                        if (
                                            !toggleMutation.isPending
                                        ) {
                                            setShowReasonModal(
                                                false
                                            );

                                            setSelectedTool(
                                                null
                                            );

                                            setBypassReason(
                                                ""
                                            );
                                        }
                                    }}
                                />
                            </div>

                            <div className="modal-body">
                                <label className="form-label fw-semibold">
                                    Bypass Reason *
                                </label>

                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={
                                        bypassReason
                                    }
                                    onChange={(event) =>
                                        setBypassReason(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter bypass reason"
                                    autoFocus
                                />


                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setShowReasonModal(
                                            false
                                        );

                                        setSelectedTool(
                                            null
                                        );

                                        setBypassReason(
                                            ""
                                        );
                                    }}
                                    disabled={
                                        toggleMutation.isPending
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={
                                        submitBypassReason
                                    }
                                    disabled={
                                        toggleMutation.isPending
                                    }
                                >
                                    {toggleMutation.isPending
                                        ? "Publishing..."
                                        : "Confirm Bypass"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= BULK BYPASS MODAL ================= */}

            {showBulkReasonModal && (
                <div
                    className="modal fade show"
                    style={{
                        display: "block",
                        background:
                            "rgba(0,0,0,0.45)",
                    }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    Bulk Tool Bypass
                                    Reason
                                </h5>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => {
                                        if (
                                            !bulkMutation.isPending
                                        ) {
                                            setShowBulkReasonModal(
                                                false
                                            );

                                            setBulkReason(
                                                ""
                                            );
                                        }
                                    }}
                                />
                            </div>

                            <div className="modal-body">
                                <p className="mb-2">
                                    This will turn bypass
                                    ON for every mapped
                                    tool of the selected
                                    line.
                                </p>

                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={bulkReason}
                                    onChange={(event) =>
                                        setBulkReason(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter bulk bypass reason"
                                    autoFocus
                                />
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setShowBulkReasonModal(
                                            false
                                        );

                                        setBulkReason("");
                                    }}
                                    disabled={
                                        bulkMutation.isPending
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={
                                        submitBulkReason
                                    }
                                    disabled={
                                        bulkMutation.isPending
                                    }
                                >
                                    {bulkMutation.isPending
                                        ? "Publishing..."
                                        : "Confirm Bulk Bypass"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ToolInterlockPage;