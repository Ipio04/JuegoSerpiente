import { Text, StyleSheet} from "react-native";
import { Colors } from "../styles/colors";
import { JSX } from "react";

interface ScoreProps {
    score: number;
    highScore: number;
}

export default function Score({ score, highScore}: ScoreProps): JSX.Element {
    return <Text style={styles.text}>🍊{score} | High Score: {highScore}</Text>;
}

const styles = StyleSheet.create({
    text: {
        fontSize: 22,
        fontWeight: "bold",
        color: Colors.primary,
    },
    }
 );