from __future__ import annotations

from fastapi import APIRouter, HTTPException

from ..core.chart_service import compute_chart
from ..schemas import ChartInput, ChartResult

router = APIRouter(tags=["charts"])


@router.post("/charts/compute", response_model=ChartResult)
def compute(inp: ChartInput) -> ChartResult:
    try:
        return compute_chart(inp)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:  # kerykeion 内部错误统一 500 带信息
        raise HTTPException(status_code=500, detail=f"chart computation failed: {e}")
