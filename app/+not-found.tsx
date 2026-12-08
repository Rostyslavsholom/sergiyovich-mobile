import { router } from "expo-router";
import { Button, Empty, Screen } from "../src/ui";
export default function NotFound() {
  return (
    <Screen>
      <Empty
        title="Тут ще немає відкриття"
        description="Цю сторінку не знайдено. Повернімося до історій."
        action={
          <Button title="На головну" onPress={() => router.replace("/")} />
        }
      />
    </Screen>
  );
}
