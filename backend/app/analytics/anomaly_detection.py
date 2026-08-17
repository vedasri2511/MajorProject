import logging
import numpy as np
from typing import List, Dict, Any

logger = logging.getLogger("ai_obs.analytics.anomaly")

def detect_anomalies(
    latencies: List[float],
    token_counts: List[int],
    z_threshold: float = 2.5
) -> Dict[str, Any]:
    """
    Computes statistical Z-score anomalies on historical latencies and token usage.
    """
    anomalies = {
        "latency_anomalies_count": 0,
        "token_anomalies_count": 0,
        "latency_mean_ms": 0.0,
        "latency_std_ms": 0.0,
        "anomalous_indices": []
    }

    if len(latencies) < 5:
        return anomalies

    lat_array = np.array(latencies, dtype=np.float64)
    mean_lat = float(np.mean(lat_array))
    std_lat = float(np.std(lat_array))

    anomalies["latency_mean_ms"] = round(mean_lat, 2)
    anomalies["latency_std_ms"] = round(std_lat, 2)

    if std_lat > 0:
        z_scores = np.abs((lat_array - mean_lat) / std_lat)
        anom_indices = np.where(z_scores > z_threshold)[0].tolist()
        anomalies["latency_anomalies_count"] = len(anom_indices)
        anomalies["anomalous_indices"] = anom_indices

    if len(token_counts) >= 5:
        tok_array = np.array(token_counts, dtype=np.float64)
        mean_tok = float(np.mean(tok_array))
        std_tok = float(np.std(tok_array))
        if std_tok > 0:
            tok_z = np.abs((tok_array - mean_tok) / std_tok)
            anomalies["token_anomalies_count"] = int(np.sum(tok_z > z_threshold))

    return anomalies
