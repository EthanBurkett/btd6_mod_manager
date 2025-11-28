package main

import (
	"context"
	"fmt"
)

const BTD6_GAME_ID = 3417

type App struct {
	ctx context.Context
	db  *Database
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	
	db, err := InitDatabase()
	if err != nil {
		fmt.Printf("Warning: Failed to initialize database: %v\n", err)
	} else {
		a.db = db
	}
}

func (a *App) shutdown(ctx context.Context) {
	if a.db != nil {
		a.db.Close()
	}
}
