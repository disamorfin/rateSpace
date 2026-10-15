import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { palette as c } from '../../src/theme';
export default function TabLayout(){return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:c.primary,tabBarInactiveTintColor:c.muted,tabBarStyle:{backgroundColor:c.card,borderTopColor:c.border,height:62,paddingBottom:6},tabBarLabelStyle:{fontSize:11}}}>
<Tabs.Screen name="index" options={{title:'Главная',tabBarIcon:({color,size})=><Ionicons name="home-outline" size={size} color={color}/>}}/>
<Tabs.Screen name="search" options={{title:'Поиск',tabBarIcon:({color,size})=><Ionicons name="search-outline" size={size} color={color}/>}}/>
<Tabs.Screen name="add" options={{title:'Добавить',tabBarIcon:({color,size})=><Ionicons name="add-circle-outline" size={size+3} color={color}/>}}/>
<Tabs.Screen name="friends" options={{title:'Друзья',tabBarIcon:({color,size})=><Ionicons name="people-outline" size={size} color={color}/>}}/>
<Tabs.Screen name="profile" options={{title:'Профиль',tabBarIcon:({color,size})=><Ionicons name="person-outline" size={size} color={color}/>}}/>
</Tabs>}
