import * as React from "react";
import{ SafeAreaView, StyleSheet, View, Text} from "react-native";
import { Colors } from "../styles/colors";
import { JSX } from "react";
import { PanGestureHandler } from "react-native-gesture-handler";
import {Direction, GestureEventType , Coordinate} from "../types/types";
import Snake from "./Snake";
import { checkGameOver } from "../utils/checkGameOver";
import Food from "./Food";
import { checkEatsFood } from "../utils/checkEatsFood";
import { randomFoodPosition } from "../utils/randomFoodPosition";
import Header from "./Header";
import Score from "./Score";

const SNAKE_INITIAL_POSITION = [{ x: 5, y: 5 }];
const FOOD_INITIAL_POSITION = { x: 5, y: 20 };
const GAME_BOUNDS = { xMin: 0, xMax: 35, yMin: 0, yMax: 63 };
const INITIAL_MOVE_INTERVAL = 50; 
const MIN_MOVE_INTERVAL = 20; 
const SCORE_INCREMENT = 10;




export default function Game(): JSX.Element {
    const [direction, setDirection] = React.useState<Direction>(Direction.Derecha);
    const [snake, setSnake] = React.useState<Coordinate[]>(SNAKE_INITIAL_POSITION);
    const [food, setFood] = React.useState<Coordinate>(FOOD_INITIAL_POSITION);
    const [isGameOver, setIsGameOver] = React.useState<boolean>(false);
    const [isPaused, setIsPaused] = React.useState<boolean>(false);
    const [score, setScore] = React.useState<number>(0);
    const [highScore, setHighScore] = React.useState<number>(0);
    const [backgroundColor, setBackgroundColor] = React.useState<string>(Colors.background);
    const [moveInterval, setMoveInterval] = React.useState<number>(INITIAL_MOVE_INTERVAL);

React.useEffect(() => {
        if (!isGameOver) {
            const intervalId = setInterval(() => {
                !isPaused && moveSnake();
            }, moveInterval);
            return () => clearInterval(intervalId);
        }
    }, [snake, isGameOver, isPaused, moveInterval]); 

    const moveSnake = () => {
        const snakeHead = snake[0];
        const newHead = { ...snakeHead };

        if (checkGameOver(snakeHead, GAME_BOUNDS)) {
            setIsGameOver(true);
            return;
        }

        switch (direction) {
            case Direction.Arriba:
                newHead.y -= 1;
                break;
            case Direction.Abajo:
                newHead.y += 1;
                break;
            case Direction.Izquierda:
                newHead.x -= 1;
                break;
            case Direction.Derecha:
                newHead.x += 1;
                break;
            default:
                break;
        }

        if (checkEatsFood(newHead, food, 2)) {
            setSnake([newHead, ...snake]);
            setFood(randomFoodPosition(GAME_BOUNDS.xMax, GAME_BOUNDS.yMax));
            setScore((prevScore) => prevScore + SCORE_INCREMENT);

            // Cambiar el color del fondo al comer comida
            setBackgroundColor(getRandomColor());

            // Actualizar puntaje más alto si es necesario
            if (score + SCORE_INCREMENT > highScore) {
                setHighScore(score + SCORE_INCREMENT);
            }

            // Aumentar la velocidad (reducir el intervalo)
            const newInterval = Math.max(MIN_MOVE_INTERVAL, moveInterval - 5); // Disminuir el intervalo, sin llegar a menos de MIN_MOVE_INTERVAL
            setMoveInterval(newInterval);
        } else {
            setSnake([newHead, ...snake.slice(0, -1)]);
        }
    };

    const getRandomColor = () => {
        const colors = [Colors.secondary, Colors.tertiary];
        return colors[Math.floor(Math.random() * colors.length)];
    };

    const handleGesture = (event: GestureEventType) => {
        const { translationX, translationY } = event.nativeEvent;

        if (Math.abs(translationX) > Math.abs(translationY)) {
            if (translationX > 0) {
                setDirection(Direction.Derecha);
            } else {
                setDirection(Direction.Izquierda);
            }
        } else {
            if (translationY > 0) {
                setDirection(Direction.Abajo);
            } else {
                setDirection(Direction.Arriba);
            }
        }
    };

    const reloadGame = () => {
        setSnake(SNAKE_INITIAL_POSITION);
        setFood(FOOD_INITIAL_POSITION);
        setIsGameOver(false);
        setScore(0);
        setDirection(Direction.Derecha);
        setIsPaused(false);
        setBackgroundColor(Colors.background); 
        setMoveInterval(INITIAL_MOVE_INTERVAL); 
    };

    const pauseGame = () => {
        setIsPaused(!isPaused);
    };

    return (
        <PanGestureHandler onGestureEvent={handleGesture}>
            <SafeAreaView style={styles.container}>
                <Header reloadGame={reloadGame} pauseGame={pauseGame} isPaused={isPaused}>
                    <Score score={score} highScore={highScore} />
                </Header>
                <View style={[styles.boundaries, { backgroundColor }]}>
                    <Snake snake={snake} />
                    <Food x={food.x} y={food.y} />
                </View>
                {isGameOver && (
                    <View style={styles.gameOver}>
                        <Text style={styles.gameOverText}>Game Over</Text>
                    </View>
                )}
            </SafeAreaView>
        </PanGestureHandler>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.primary,
    },
    boundaries: {
        flex: 1,
        borderColor: Colors.primary,
        borderWidth: 12,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    gameOver: {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: [{ translateX: -150 }, { translateY: -25 }],
    },
    gameOverText: {
        fontSize: 24,
        fontWeight: "bold",
        color: Colors.primary,
    },
});