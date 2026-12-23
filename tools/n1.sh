F="I.list.find(R=>R.key==="
tools/rooms2.sh n1 "bar|${F}'bar'&&R.D>5)" "deck|G.live().deck|-.06|.5" "platform|G.live().stations[0].up|-.3|.7" "platform2|G.live().stations[0].up|-.8|2.6" "hall|((window.UU=G.walk().floors(I.list.find(R=>R.key==='lobby'&&!!R.b)))[1].hall)" "stu|UU[1].rooms[1]" "stu2|UU[2].rooms[2]" "stu3|UU[3].rooms[1]" "hall2|UU[2].hall|-.5|1.57" "roof|UU.at(-1).hall|-.4" 
