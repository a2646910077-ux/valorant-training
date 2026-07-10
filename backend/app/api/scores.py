from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, func, distinct

from ..database import get_db
from ..models import Score, User
from ..schemas import ScoreCreate, ScoreResponse, LeaderboardResponse
from .auth import get_current_user

router = APIRouter(prefix="/scores", tags=["scores"])

@router.post("/", response_model=ScoreResponse, status_code=status.HTTP_201_CREATED)
def submit_score(score_create: ScoreCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    existing_score = db.query(Score).filter(
        Score.user_id == current_user.id,
        Score.game_mode == score_create.game_mode
    ).first()

    should_save = False
    if not existing_score:
        should_save = True
    else:
        if score_create.game_mode == 'timed':
            if score_create.targets_hit > existing_score.targets_hit:
                should_save = True
        else:
            if score_create.time_seconds < existing_score.time_seconds:
                should_save = True

    if should_save:
        if existing_score:
            db.delete(existing_score)
            db.commit()

        new_score = Score(
            user_id=current_user.id,
            game_mode=score_create.game_mode,
            score=score_create.score,
            time_seconds=score_create.time_seconds,
            targets_hit=score_create.targets_hit,
            total_targets=score_create.total_targets,
            accuracy=score_create.accuracy
        )
        db.add(new_score)
        db.commit()
        db.refresh(new_score)
        
        score_response = ScoreResponse(
            id=new_score.id,
            user_id=new_score.user_id,
            username=current_user.username,
            game_mode=new_score.game_mode,
            score=new_score.score,
            time_seconds=new_score.time_seconds,
            targets_hit=new_score.targets_hit,
            total_targets=new_score.total_targets,
            accuracy=new_score.accuracy,
            created_at=new_score.created_at
        )
        return score_response
    else:
        score_response = ScoreResponse(
            id=existing_score.id,
            user_id=existing_score.user_id,
            username=current_user.username,
            game_mode=existing_score.game_mode,
            score=existing_score.score,
            time_seconds=existing_score.time_seconds,
            targets_hit=existing_score.targets_hit,
            total_targets=existing_score.total_targets,
            accuracy=existing_score.accuracy,
            created_at=existing_score.created_at
        )
        return score_response

@router.get("/leaderboard", response_model=list[LeaderboardResponse])
def get_leaderboard(game_mode: str = None, limit: int = 10, db: Session = Depends(get_db)):
    leaderboard = []
    
    if game_mode:
        modes = [game_mode]
    else:
        modes = ['fixed', 'timed', 'moving']
    
    for mode in modes:
        if mode == 'timed':
            subquery = db.query(
                Score.user_id,
                func.max(Score.targets_hit).label('best_targets')
            ).filter(Score.game_mode == mode).group_by(Score.user_id).subquery()
            
            query = db.query(
                Score,
                User,
                subquery.c.best_targets
            ).join(
                User, Score.user_id == User.id
            ).join(
                subquery,
                (Score.user_id == subquery.c.user_id) & 
                (Score.targets_hit == subquery.c.best_targets)
            ).filter(Score.game_mode == mode)
            
            results = query.all()
            
            user_scores = {}
            for score, user, best_targets in results:
                if user.id not in user_scores:
                    user_scores[user.id] = {
                        'score': score,
                        'user': user,
                        'targets_hit': best_targets
                    }
                else:
                    if score.time_seconds < user_scores[user.id]['score'].time_seconds:
                        user_scores[user.id] = {
                            'score': score,
                            'user': user,
                            'targets_hit': best_targets
                        }
            
            sorted_results = sorted(
                user_scores.values(),
                key=lambda x: (-x['targets_hit'], x['score'].time_seconds)
            )[:limit]
        else:
            subquery = db.query(
                Score.user_id,
                func.min(Score.time_seconds).label('best_time')
            ).filter(Score.game_mode == mode).group_by(Score.user_id).subquery()
            
            query = db.query(
                Score,
                User,
                subquery.c.best_time
            ).join(
                User, Score.user_id == User.id
            ).join(
                subquery,
                (Score.user_id == subquery.c.user_id) & 
                (Score.time_seconds == subquery.c.best_time)
            ).filter(Score.game_mode == mode)
            
            results = query.all()
            
            user_scores = {}
            for score, user, best_time in results:
                if user.id not in user_scores:
                    user_scores[user.id] = {
                        'score': score,
                        'user': user,
                        'time_seconds': best_time
                    }
                else:
                    if score.score > user_scores[user.id]['score'].score:
                        user_scores[user.id] = {
                            'score': score,
                            'user': user,
                            'time_seconds': best_time
                        }
            
            sorted_results = sorted(
                user_scores.values(),
                key=lambda x: (x['time_seconds'], -x['score'].score)
            )[:limit]
        
        for rank, item in enumerate(sorted_results, 1):
            score = item['score']
            user = item['user']
            leaderboard.append(LeaderboardResponse(
                rank=rank,
                username=user.username,
                score=score.score,
                time_seconds=score.time_seconds,
                targets_hit=score.targets_hit,
                accuracy=score.accuracy
            ))
    
    return leaderboard

@router.get("/user/{user_id}", response_model=list[ScoreResponse])
def get_user_scores(user_id: int, game_mode: str = None, db: Session = Depends(get_db)):
    query = db.query(Score).filter(Score.user_id == user_id)
    
    if game_mode:
        query = query.filter(Score.game_mode == game_mode)
    
    scores = query.order_by(desc(Score.created_at)).all()
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    response = []
    for score in scores:
        response.append(ScoreResponse(
            id=score.id,
            user_id=score.user_id,
            username=user.username,
            game_mode=score.game_mode,
            score=score.score,
            time_seconds=score.time_seconds,
            targets_hit=score.targets_hit,
            total_targets=score.total_targets,
            accuracy=score.accuracy,
            created_at=score.created_at
        ))
    
    return response