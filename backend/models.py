from pydantic import BaseModel
from typing import Optional, List
from enum import Enum


class PlayingStyle(str, Enum):
    aggressive = "aggressive"
    balanced = "balanced"
    positional = "positional"


class AnalysisRequest(BaseModel):
    moves: str
    style: PlayingStyle = PlayingStyle.balanced


class ELI5Request(BaseModel):
    opening_name: str
    moves: str


class TrainingPlanRequest(BaseModel):
    opening_name: str
    style: PlayingStyle


class FlashcardRequest(BaseModel):
    opening_name: str
    moves: str


class CompareRequest(BaseModel):
    opening_a: str
    opening_b: str
    moves: str


class HistoryItem(BaseModel):
    id: str
    moves: str
    style: str
    timestamp: str
    result_summary: str
