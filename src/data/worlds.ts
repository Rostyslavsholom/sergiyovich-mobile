import type { IconName } from "../ui/Icon";
export const worlds: {
  id: string;
  title: string;
  label: string;
  description: string;
  categories: string[];
  icon: IconName;
  find: string;
}[] = [
  {
    id: "observatory",
    title: "Обсерваторія",
    label: "Обсерваторія",
    description: "Світло, море й далекий космос",
    categories: ["Наука та природа", "Всесвіт"],
    icon: "globe",
    find: "Кристал світла",
  },
  {
    id: "workshop",
    title: "Майстерня",
    label: "Майстерня",
    description: "Механізми у звичних речах",
    categories: ["Прихована інженерія"],
    icon: "gear",
    find: "Латунна шестерня",
  },
  {
    id: "library",
    title: "Бібліотека людини",
    label: "Бібліотека",
    description: "Увага, сприйняття й ми самі",
    categories: ["Людина та психологія"],
    icon: "brain",
    find: "Сторінка спостережень",
  },
];
export const worldFor = (category: string) =>
  worlds.find((x) => x.categories.includes(category))!;
