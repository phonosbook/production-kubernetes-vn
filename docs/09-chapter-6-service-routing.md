---
title: "CHAPTER 6 Service Routing"
---

# CHAPTER 6 Service Routing

Định tuyến dịch vụ là một khả năng quan trọng của nền tảng dựa trên Kubernetes. Trong khi lớp mạng container đảm nhiệm các nguyên tắc cấp thấp kết nối các Pod, thì các nhà phát triển cần các cơ chế cấp cao hơn để kết nối các dịch vụ (tức là định tuyến dịch vụ đông-tây) và hiển thị các ứng dụng cho khách hàng của họ (tức là định tuyến dịch vụ bắc-nam).  Định tuyến dịch vụ bao gồm ba mối quan tâm cung cấp các cơ chế như vậy: Dịch vụ, Ingress và lưới dịch vụ.

Các dịch vụ cung cấp cách xử lý một nhóm Pod dưới dạng một đơn vị hoặc dịch vụ mạng. Chúng cung cấp các tính năng định tuyến và cân bằng tải cho phép mở rộng quy mô ứng dụng theo chiều ngang trên cụm.  Hơn nữa, Dịch vụ còn cung cấp các cơ chế khám phá dịch vụ mà ứng dụng có thể sử dụng để khám phá và tương tác với các phần phụ thuộc của chúng.  Cuối cùng, Dịch vụ cũng cung cấp cơ chế lớp 3/4 để hiển thị khối lượng công việc cho các máy khách mạng bên ngoài cụm.

Ingress xử lý việc định tuyến bắc-nam trong cụm.  Nó đóng vai trò là điểm truy cập vào khối lượng công việc đang chạy trong cụm, chủ yếu là các dịch vụ HTTP và HTTPS.  Ingress cung cấp khả năng cân bằng tải lớp 7 cho phép định tuyến lưu lượng truy cập chi tiết hơn Dịch vụ. Việc cân bằng tải lưu lượng truy cập được xử lý bởi bộ điều khiển Ingress, bộ điều khiển này phải được cài đặt trong cụm.  Bộ điều khiển xâm nhập tận dụng các công nghệ proxy như Envoy, NGINX hoặc HAProxy. Bộ điều khiển nhận cấu hình Ingress từ API Kubernetes và định cấu hình proxy tương ứng. Lưới dịch vụ là lớp định tuyến dịch vụ cung cấp các tính năng định tuyến, bảo mật và khả năng quan sát nâng cao. Nó chủ yếu liên quan đến việc định tuyến dịch vụ theo hướng đông-tây, nhưng một số triển khai cũng có thể xử lý việc định tuyến theo hướng bắc-nam. Các dịch vụ trong mạng giao tiếp với nhau thông qua các proxy giúp tăng cường kết nối. Việc sử dụng proxy làm cho lưới trở nên hấp dẫn vì chúng tăng cường khối lượng công việc mà không cần thay đổi mã nguồn.

Chương này đi sâu vào các khả năng định tuyến dịch vụ này, những khả năng này rất quan trọng trong nền tảng Kubernetes sản xuất. Đầu tiên, chúng ta sẽ thảo luận về Dịch vụ, các loại Dịch vụ khác nhau và cách chúng được triển khai. Tiếp theo, chúng ta sẽ khám phá Ingress, bộ điều khiển Ingress và những cân nhắc khác nhau cần tính đến khi chạy Ingress trong sản xuất. Cuối cùng, chúng ta sẽ đề cập đến các lưới dịch vụ, cách chúng hoạt động trên Kubernetes và những điều cần cân nhắc khi áp dụng lưới dịch vụ trong nền tảng sản xuất. **Dịch vụ Kubernetes** Dịch vụ Kubernetes là nền tảng cho việc định tuyến dịch vụ. Dịch vụ là một bản tóm tắt mạng cung cấp khả năng cân bằng tải cơ bản trên một số Nhóm.  Trong hầu hết các trường hợp, khối lượng công việc chạy trong cụm sử dụng Dịch vụ để liên lạc với nhau. Sử dụng Dịch vụ thay vì IP Pod được ưu tiên vì tính chất có thể thay thế của Pod. Trong phần này, chúng ta sẽ xem xét Dịch vụ Kubernetes và các loại Dịch vụ khác nhau. Chúng ta cũng sẽ xem xét Điểm cuối, một tài nguyên Kubernetes khác có liên quan mật thiết đến Dịch vụ. Sau đó chúng ta sẽ đi sâu vào chi tiết triển khai Dịch vụ và thảo luận về kube- proxy. Cuối cùng, chúng ta sẽ thảo luận về Khám phá dịch vụ và những cân nhắc cần thực hiện đối với máy chủ DNS trong cụm.

## Tóm tắt dịch vụ

Dịch vụ là tài nguyên API cốt lõi trong Kubernetes giúp cân bằng tải lưu lượng truy cập trên nhiều Pod. Dịch vụ thực hiện cân bằng tải ở lớp L3/L4 trong mô hình OSI. Nó nhận một gói có IP và cổng đích rồi chuyển tiếp nó đến Pod phụ trợ.

Bộ cân bằng tải thường có giao diện người dùng và nhóm phụ trợ. Dịch vụ cũng vậy. Giao diện người dùng của Dịch vụ là ClusterIP. ClusterIP là một địa chỉ IP ảo (VIP) có thể truy cập được từ bên trong cụm. Khối lượng công việc sử dụng VIP này để liên lạc với Dịch vụ. Nhóm phụ trợ là tập hợp các Pod đáp ứng bộ chọn Pod của Dịch vụ. Các Pod này nhận được lưu lượng truy cập dành cho IP Cụm. Hình 6-1 mô tả giao diện người dùng của Dịch vụ và nhóm phụ trợ của nó.

![Hình](/img/p150-38.jpg)

*Hình 6-1. Dịch vụ có một giao diện người dùng và một nhóm phụ trợ. Giao diện* *người dùng là ClusterIP, trong khi phần phụ trợ là một tập hợp các Pod.*

### Quản lý địa chỉ IP dịch vụ

Như chúng ta đã thảo luận ở chương trước, bạn định cấu hình hai dải địa chỉ IP khi triển khai Kubernetes. Một mặt, dải IP Pod hoặc khối CIDR cung cấp địa chỉ IP cho từng Pod trong cụm.  Mặt khác, khối CIDR dịch vụ cung cấp địa chỉ IP cho các Dịch vụ trong cụm. CIDR này là phạm vi mà Kubernetes sử dụng để gán ClusterIP cho Dịch vụ.

Máy chủ API xử lý Quản lý địa chỉ IP (IPAM) cho Dịch vụ Kubernetes. Khi bạn tạo một Dịch vụ, Máy chủ API (với sự trợ giúp của etcd) sẽ phân bổ một địa chỉ IP từ khối CIDR dịch vụ và ghi nó vào trường ClusterIP của Dịch vụ.

Khi tạo Dịch vụ, bạn cũng có thể chỉ định ClusterIP trong đặc tả Dịch vụ. Trong trường hợp này, Máy chủ API đảm bảo rằng địa chỉ IP được yêu cầu có sẵn và nằm trong khối CIDR dịch vụ. Như đã nói, việc thiết lập rõ ràng ClusterIP là một phản mẫu.

### Tài nguyên dịch vụ

Tài nguyên Dịch vụ chứa cấu hình của một Dịch vụ nhất định, bao gồm tên, loại, cổng, v.v. Ví dụ 6-1 là một ví dụ về định nghĩa Dịch vụ trong biểu diễn YAML của nó có tên `nginx`.

*Ví dụ 6-1. Định nghĩa dịch vụ hiển thị NGINX trên ClusterIP*

```
apiVersion: v1
kind: Service
metadata:
  name: nginx
spec:
  selector:
    app: nginx
  ports:
    - protocol: TCP
      port: 80
      targetPort: 8080
  clusterIP: 172.21.219.227
  type: ClusterIP
```

Bộ chọn Pod. Kubernetes sử dụng bộ chọn này để tìm các Pod thuộc Dịch vụ này.

Các cổng có thể truy cập được thông qua Dịch vụ.

Kubernetes hỗ trợ các giao thức TCP, UDP và SCTP trong Dịch vụ.

Cổng nơi Dịch vụ có thể được tiếp cận.

Cổng nơi Pod phụ trợ đang lắng nghe, cổng này có thể khác với cổng mà Dịch vụ hiển thị (trường `port` ở trên).

IP cụm mà Kubernetes phân bổ cho Dịch vụ này.

Bộ chọn Pod của Dịch vụ xác định các Pod thuộc về Dịch vụ.  Bộ chọn Pod là tập hợp các cặp khóa/giá trị mà Kubernetes đánh giá dựa trên các Pod trong cùng Không gian tên với Dịch vụ. Nếu một Pod có cùng cặp khóa/giá trị trong nhãn thì Kubernetes sẽ thêm địa chỉ IP của Pod vào nhóm phụ trợ của Dịch vụ. Việc quản lý nhóm phụ trợ được xử lý bởi bộ điều khiển Điểm cuối thông qua tài nguyên Điểm cuối. Chúng ta sẽ thảo luận về Điểm cuối chi tiết hơn ở phần sau của chương này.

**Các loại dịch vụ** Cho đến thời điểm này, chúng ta chủ yếu nói về Dịch vụ ClusterIP, đây là loại Dịch vụ mặc định. Kubernetes cung cấp nhiều loại Dịch vụ cung cấp các tính năng bổ sung ngoài IP cụm. Trong phần này, chúng ta sẽ thảo luận về từng loại Dịch vụ và mức độ hữu ích của chúng.

**IP cụm.**    Chúng tôi đã thảo luận về loại Dịch vụ này trong các phần trước. Tóm lại, Dịch vụ ClusterIP tạo một địa chỉ IP ảo (VIP) được hỗ trợ bởi một hoặc nhiều Pod. Thông thường, VIP chỉ khả dụng cho khối lượng công việc chạy bên trong cụm. Hình 6-2 hiển thị Dịch vụ ClusterIP.

![Hình](/img/p152-39.jpg)

*Hình 6-2. Dịch vụ ClusterIP là một dịch vụ VIP có thể truy cập được đối với khối* *lượng công việc đang chạy trong cụm.*

**NodePort.**    Dịch vụ NodePort rất hữu ích khi bạn cần hiển thị Dịch vụ cho các máy khách mạng bên ngoài cụm, chẳng hạn như các ứng dụng hiện có đang chạy trong VM hoặc người dùng ứng dụng web.

Như tên cho thấy, Dịch vụ NodePort hiển thị Dịch vụ trên một cổng trên tất cả các nút cụm.  Cổng được chỉ định ngẫu nhiên từ phạm vi cổng có thể định cấu hình.  Sau khi được chỉ định, tất cả các nút trong cụm sẽ lắng nghe các kết nối trên cổng nhất định. Hình 6-3 hiển thị Dịch vụ NodePort.

![Hình](/img/p153-40.jpg)

*Hình 6-3. Dịch vụ NodePort mở một cổng ngẫu nhiên trên tất cả các nút cụm.* *Khách hàng bên ngoài cụm có thể truy cập Dịch vụ thông qua cổng này.*

Thách thức chính với Dịch vụ NodePort là khách hàng cần biết số cổng nút của Dịch vụ và địa chỉ IP của ít nhất một nút cụm để tiếp cận Dịch vụ. Đây là vấn đề vì các nút có thể bị lỗi hoặc bị xóa khỏi cụm.

Một cách phổ biến để giải quyết thách thức này là sử dụng bộ cân bằng tải bên ngoài trước Dịch vụ NodePort. Với phương pháp này, khách hàng không cần biết địa chỉ IP của các nút cụm hoặc số cổng của Dịch vụ. Thay vào đó, bộ cân bằng tải hoạt động như một điểm truy cập duy nhất vào Dịch vụ.

Nhược điểm của giải pháp này là bạn cần quản lý các bộ cân bằng tải bên ngoài và cập nhật cấu hình của chúng liên tục.  Nhà phát triển có tạo Dịch vụ NodePort mới không? Tạo một bộ cân bằng tải mới. Bạn đã thêm nút mới vào cụm chưa? Thêm nút mới vào nhóm phụ trợ của tất cả các bộ cân bằng tải.

Trong hầu hết các trường hợp, có những lựa chọn thay thế tốt hơn cho việc sử dụng Dịch vụ NodePort. Dịch vụ LoadBa-lancer mà chúng ta sẽ thảo luận tiếp theo là một trong những lựa chọn đó.  Bộ điều khiển xâm nhập là một tùy chọn khác mà chúng ta sẽ khám phá sau trong chương này trong “Ingress” trên trang 152.

**Bộ cân bằng tải.**    Dịch vụ LoadBalancer được xây dựng dựa trên Dịch vụ NodePort để giải quyết một số nhược điểm của nó.  Về cốt lõi, Dịch vụ LoadBalancer là một Dịch vụ NodePort dưới vỏ bọc. Tuy nhiên, Dịch vụ LoadBalancer có chức năng bổ sung được bộ điều khiển đáp ứng. Bộ điều khiển, còn được gọi là bộ tích hợp nhà cung cấp đám mây, chịu trách nhiệm tự động kết nối Dịch vụ NodePort với bộ cân bằng tải bên ngoài. Nói cách khác, bộ điều khiển đảm nhiệm việc tạo, quản lý và định cấu hình các bộ cân bằng tải bên ngoài để đáp ứng với cấu hình của Dịch vụ LoadBalancer trong cụm. Bộ điều khiển thực hiện điều này bằng cách tương tác với các API cung cấp hoặc định cấu hình bộ cân bằng tải. Sự tương tác này được mô tả trong Hình 6-4.

![Hình](/img/p154-41.jpg)

*Hình 6-4. Dịch vụ LoadBalancer tận dụng sự tích hợp của nhà cung cấp đám mây để* *tạo bộ cân bằng tải bên ngoài, giúp chuyển tiếp lưu lượng truy cập đến các cổng* *nút. Ở cấp độ nút, Dịch vụ giống như NodePort.*

Kubernetes có bộ điều khiển tích hợp cho một số nhà cung cấp đám mây, bao gồm Amazon Web Services (AWS), Google Cloud và Microsoft Azure. Các bộ điều khiển tích hợp này thường được gọi là nhà cung cấp đám mây trong cây vì chúng được triển khai bên trong cây mã nguồn Kubernetes.

Khi dự án Kubernetes phát triển, các nhà cung cấp đám mây ngoài cây nổi lên như một giải pháp thay thế cho các nhà cung cấp trong cây.  Các nhà cung cấp bên ngoài cho phép các nhà cung cấp bộ cân bằng tải cung cấp việc triển khai vòng kiểm soát Dịch vụ LoadBalancer của họ. Tại thời điểm này, Kubernetes hỗ trợ cả nhà cung cấp trong cây và ngoài cây.  Tuy nhiên, cộng đồng đang nhanh chóng áp dụng các nhà cung cấp ngoài cây, vì các nhà cung cấp trên cây không còn được dùng nữa.

### Dịch vụ LoadBalancer không cần nhà cung cấp đám mây

Nếu chạy Kubernetes mà không tích hợp nhà cung cấp đám mây, bạn sẽ nhận thấy Dịch vụ LoadBalancer vẫn ở trạng thái “Đang chờ xử lý”. Một ví dụ điển hình về vấn đề này là việc triển khai kim loại trần.  Nếu bạn đang chạy nền tảng của mình trên kim loại trần, bạn có thể tận dụng MetalLB để hỗ trợ Dịch vụ LoadBalancer.

MetalLB là một dự án nguồn mở cung cấp hỗ trợ cho Dịch vụ LoadBalancer trên kim loại trần. MetalLB chạy trong cụm và nó có thể hoạt động ở một trong hai chế độ. Ở chế độ lớp 2, một trong các nút cụm trở thành nút dẫn đầu và bắt đầu phản hồi các yêu cầu ARP cho IP bên ngoài của Dịch vụ LoadBalancer. Khi lưu lượng truy cập đạt đến mức dẫn đầu, kube-proxy sẽ xử lý phần còn lại.  Nếu nút dẫn đầu thất bại, nút khác trong cụm tiếp quản và bắt đầu xử lý các yêu cầu. Nhược điểm lớn của chế độ này là nó không cung cấp khả năng cân bằng tải thực sự, vì một nút duy nhất phản hồi các yêu cầu ARP.

Chế độ hoạt động thứ hai sử dụng BGP để ngang hàng với các bộ định tuyến mạng của bạn. Thông qua mối quan hệ ngang hàng, MetalLB quảng cáo các IP bên ngoài của Dịch vụ LoadBalancer. Tương tự như chế độ lớp 2, kube-proxy đảm nhiệm việc định tuyến lưu lượng truy cập từ một trong các nút cụm đến Pod phụ trợ. Chế độ BGP giải quyết các hạn chế của chế độ lớp 2, do lưu lượng được cân bằng tải trên nhiều nút thay vì một nút dẫn đầu duy nhất.

Nếu bạn cần hỗ trợ Dịch vụ LoadBalancer, MetalLB có thể cung cấp một lộ trình khả thi về phía trước. Tuy nhiên, trong hầu hết các trường hợp, bạn có thể thoát khỏi mà không cần hỗ trợ Dịch vụ LoadBalancer. Ví dụ: nếu phần lớn ứng dụng của bạn là dịch vụ HTTP, bạn có thể tận dụng bộ điều khiển Ingress để cân bằng tải và đưa lưu lượng truy cập vào các ứng dụng này.

**Tên bên ngoài.**    Loại Dịch vụ tên bên ngoài không thực hiện bất kỳ loại cân bằng tải hoặc ủy quyền nào.  Thay vào đó, Dịch vụ tên ngoài chủ yếu là một cấu trúc khám phá dịch vụ được triển khai trong DNS của cụm. Dịch vụ tên bên ngoài ánh xạ Dịch vụ cụm tới tên DNS. Vì không liên quan đến cân bằng tải nên các Dịch vụ thuộc loại này thiếu ClusterIP.

Dịch vụ Tên bên ngoài hữu ích theo nhiều cách khác nhau. Ví dụ: các nỗ lực di chuyển ứng dụng từng phần có thể được hưởng lợi từ Dịch vụ Tên bên ngoài. Nếu di chuyển các thành phần của ứng dụng sang Kubernetes trong khi để một số phần phụ thuộc của nó ở bên ngoài, bạn có thể sử dụng Dịch vụ tên bên ngoài làm cầu nối trong khi hoàn tất quá trình di chuyển. Sau khi di chuyển toàn bộ ứng dụng, bạn có thể thay đổi loại Dịch vụ thành ClusterIP mà không phải thay đổi việc triển khai ứng dụng. Mặc dù hữu ích theo những cách sáng tạo, Dịch vụ tên bên ngoài có lẽ là loại Dịch vụ ít phổ biến nhất được sử dụng.

**Dịch vụ không đầu.**    Giống như Dịch vụ tên bên ngoài, loại Dịch vụ không đầu không phân bổ ClusterIP hoặc cung cấp bất kỳ cân bằng tải nào. Dịch vụ không đầu chỉ hoạt động như một cách để đăng ký Dịch vụ và Điểm cuối của nó trong API Kubernetes và máy chủ DNS của cụm. Dịch vụ không đầu rất hữu ích khi các ứng dụng cần kết nối với các bản sao hoặc Pod cụ thể của một dịch vụ. Các ứng dụng như vậy có thể sử dụng tính năng khám phá dịch vụ để tìm tất cả IP Pod đằng sau Dịch vụ, sau đó thiết lập kết nối với các Pod cụ thể.

**Các giao thức truyền thông được hỗ trợ** Dịch vụ Kubernetes hỗ trợ một bộ giao thức cụ thể: TCP, UDP và SCTP.  Mỗi cổng được liệt kê trong tài nguyên Dịch vụ chỉ định số cổng và giao thức. Dịch vụ có thể hiển thị nhiều cổng với các giao thức khác nhau. Ví dụ: đoạn mã sau hiển thị định nghĩa YAML của Dịch vụ `kube-dns`.  Lưu ý cách danh sách các cổng bao gồm cổng TCP 53 và cổng UDP 53:

```
apiVersion: v1
kind: Service
metadata:
  labels:
    k8s-app: kube-dns
    kubernetes.io/cluster-service: "true"
    kubernetes.io/name: KubeDNS
  name: kube-dns
  namespace: kube-system
spec:
  clusterIP: 10.96.0.10
  ports:
  - name: dns
    port: 53
    protocol: UDP
    targetPort: 53
  - name: dns-tcp
    port: 53
    protocol: TCP
    targetPort: 53
  - name: metrics
    port: 9153
    protocol: TCP
    targetPort: 9153
  selector:
    k8s-app: kube-dns
  type: ClusterIP
```

**Giao thức và dịch vụ khắc phục sự cố** Trong khi làm việc với Kubernetes, bạn có thể đã thử sử dụng `ping` để khắc phục sự cố Dịch vụ Kubernetes. Bạn có thể thấy rằng mọi nỗ lực ping Dịch vụ đều dẫn đến mất gói 100%.  Vấn đề khi sử dụng `ping` là nó sử dụng các gói dữ liệu ICMP, vốn không được hỗ trợ trong Dịch vụ Kubernetes.

Thay vì sử dụng `ping`, bạn phải sử dụng các công cụ thay thế khi gặp Dịch vụ xử lý sự cố.  Nếu bạn đang muốn kiểm tra khả năng kết nối, hãy chọn một công cụ hoạt động với giao thức của Dịch vụ. Ví dụ: nếu bạn cần khắc phục sự cố máy chủ web, bạn có thể sử dụng `telnet` để kiểm tra xem bạn có thể thiết lập kết nối TCP với máy chủ hay không.

Một cách nhanh chóng khác để khắc phục sự cố Dịch vụ là xác minh rằng bộ chọn Pod đang chọn ít nhất một Pod bằng cách kiểm tra tài nguyên Điểm cuối tương ứng. Bộ chọn không hợp lệ là vấn đề thường gặp với Dịch vụ.

Như chúng ta đã thảo luận cho đến thời điểm này, Dịch vụ tải lưu lượng cân bằng trên các Nhóm. Tài nguyên API dịch vụ đại diện cho giao diện người dùng của bộ cân bằng tải. Phần phụ trợ hoặc tập hợp các Pod phía sau bộ cân bằng tải được theo dõi bởi tài nguyên và bộ điều khiển Điểm cuối mà chúng ta sẽ thảo luận tiếp theo.

### Điểm cuối

Tài nguyên Điểm cuối là một đối tượng API khác có liên quan đến việc triển khai Dịch vụ Kubernetes.  Mọi tài nguyên Dịch vụ đều có tài nguyên Điểm cuối anh chị em.  Nếu nhớ lại sự tương tự của bộ cân bằng tải, bạn có thể coi đối tượng Điểm cuối là nhóm địa chỉ IP nhận lưu lượng truy cập. Hình 6-5 cho thấy mối quan hệ giữa Dịch vụ và Điểm cuối.

![Hình](/img/p157-42.jpg)

*Hìnhure 6-5. Mối quan hệ giữa Dịch vụ và tài nguyên Endpoint* *ces.*

### Tài nguyên điểm cuối

Một ví dụ về tài nguyên Điểm cuối cho Dịch vụ `nginx` trong Ví dụ 6-1 có thể trông như thế này (một số trường không liên quan đã bị xóa):

```
apiVersion: v1
kind: Endpoints
metadata:
  labels:
    run: nginx
  name: nginx
  namespace: default
subsets:
- addresses:
```

```
  - ip: 10.244.0.10
    nodeName: kube03
    targetRef:
      kind: Pod
      name: nginx-76df748b9-gblnn
      namespace: default
  - ip: 10.244.0.9
    nodeName: kube04
    targetRef:
      kind: Pod
      name: nginx-76df748b9-gb7wl
      namespace: default
  ports:
  - port: 8080
    protocol: TCP
```

Trong ví dụ này, có hai Pod hỗ trợ Dịch vụ `nginx`. Lưu lượng mạng dành cho `nginx` ClusterIP được cân bằng tải trên hai Pod này. Ngoài ra, hãy lưu ý cổng là 8080 chứ không phải 80. Cổng này khớp với trường `targetPort` được chỉ định trong Dịch vụ. Đây là cổng mà các Pod phụ trợ đang lắng nghe.

### Bộ điều khiển điểm cuối

Một điều thú vị về tài nguyên Điểm cuối là Kubernetes tự động tạo nó khi bạn tạo Dịch vụ.  Điều này hơi khác so với các tài nguyên API khác mà bạn thường tương tác.

Bộ điều khiển Điểm cuối chịu trách nhiệm tạo và duy trì các đối tượng Điểm cuối. Bất cứ khi nào bạn tạo một Dịch vụ, bộ điều khiển Điểm cuối sẽ tạo tài nguyên Điểm cuối anh chị em. Quan trọng hơn, nó cũng cập nhật danh sách IP trong đối tượng Endpoint khi cần thiết.

Bộ điều khiển sử dụng bộ chọn Pod của Dịch vụ để tìm các Pod thuộc về Dịch vụ. Sau khi có bộ Pod, bộ điều khiển sẽ lấy địa chỉ IP của Pod và cập nhật tài nguyên Điểm cuối tương ứng.

Địa chỉ trong tài nguyên Điểm cuối có thể thuộc một trong hai bộ: địa chỉ (sẵn sàng) và không phải Địa chỉ sẵn sàng.  Bộ điều khiển Điểm cuối xác định xem một địa chỉ đã sẵn sàng hay chưa bằng cách kiểm tra điều kiện Sẵn sàng của Pod tương ứng. Ngược lại, trạng thái Sẵn sàng của Pod phụ thuộc vào nhiều yếu tố. Ví dụ, một trong số đó là liệu Pod có được lên lịch hay không. Nếu Pod đang chờ xử lý (không được lên lịch), trạng thái Sẵn sàng của nó là sai. Cuối cùng, một Pod được coi là sẵn sàng khi nó đang chạy và vượt qua cuộc thăm dò mức độ sẵn sàng của nó.

### Pod readiness and readiness probes

Trong phần trước, chúng ta đã thảo luận về cách Bộ điều khiển điểm cuối xác định xem địa chỉ IP Pod có sẵn sàng chấp nhận lưu lượng truy cập hay không.  Nhưng làm thế nào để Kubernetes biết liệu Pod đã sẵn sàng hay chưa?

Có hai phương pháp bổ sung mà Kubernetes sử dụng để xác định mức độ sẵn sàng của Pod:

*Thông tin nền tảng* Kubernetes có thông tin về khối lượng công việc mà nó quản lý.  Ví dụ: hệ thống biết liệu Pod đã được lên lịch thành công tới một nút hay chưa. Nó cũng biết liệu các thùng chứa của Pod có hoạt động hay không.

*Thăm dò mức độ sẵn sàng* Nhà phát triển có thể định cấu hình các thăm dò mức độ sẵn sàng cho khối lượng công việc của họ.  Khi được thiết lập, kubelet sẽ thăm dò khối lượng công việc theo định kỳ để xác định xem nó có sẵn sàng nhận lưu lượng truy cập hay không. Thăm dò Pods về mức độ sẵn sàng mạnh hơn việc xác định mức độ sẵn sàng dựa trên thông tin nền tảng vì thăm dò sẽ kiểm tra các mối quan tâm cụ thể của ứng dụng.  Ví dụ: đầu dò có thể kiểm tra xem quá trình khởi tạo nội bộ của ứng dụng đã hoàn tất hay chưa. Thăm dò sự sẵn sàng là rất cần thiết. Nếu không có chúng, cụm sẽ định tuyến lưu lượng truy cập đến khối lượng công việc có thể không xử lý được, điều này sẽ dẫn đến lỗi ứng dụng và khiến người dùng cuối khó chịu. Đảm bảo rằng bạn luôn xác định các thăm dò mức độ sẵn sàng trong các ứng dụng bạn triển khai trên Kubernetes. Trong Chương 14, chúng ta sẽ thảo luận sâu hơn về các thăm dò mức độ sẵn sàng.

### Tài nguyên EndpointSlices

Tài nguyên EndpointSlices là một tối ưu hóa được triển khai trong Kubernetes v1.16. Nó giải quyết các vấn đề về khả năng mở rộng có thể phát sinh với tài nguyên Điểm cuối trong quá trình triển khai cụm lớn. Hãy cùng xem xét những vấn đề này và khám phá cách EndpointSlices trợ giúp. Để triển khai Dịch vụ và làm cho chúng có thể định tuyến được, mỗi nút trong cụm sẽ theo dõi API điểm cuối và đăng ký các thay đổi. Bất cứ khi nào tài nguyên Điểm cuối được cập nhật, nó phải được truyền đến tất cả các nút trong cụm để có hiệu lực. Một sự kiện mở rộng quy mô là một ví dụ điển hình.  Bất cứ khi nào có thay đổi đối với tập hợp Pod trong tài nguyên Điểm cuối, máy chủ API sẽ gửi toàn bộ đối tượng được cập nhật đến tất cả các nút cụm. Cách tiếp cận này để xử lý API điểm cuối không có khả năng mở rộng tốt với các cụm lớn hơn vì nhiều lý do:

- Các cụm lớn chứa nhiều nút.  Càng nhiều nút trong cụm thì càng cần gửi nhiều bản cập nhật khi đối tượng Điểm cuối thay đổi.
- Cụm càng lớn thì bạn càng có thể lưu trữ nhiều Pod (và Dịch vụ). Khi số lượng Pod tăng lên, tần suất cập nhật tài nguyên Endpoint cũng tăng lên.
- Kích thước của tài nguyên Điểm cuối tăng lên khi số lượng Pod thuộc Dịch vụ tăng lên.  Các đối tượng Điểm cuối lớn hơn yêu cầu nhiều tài nguyên mạng và lưu trữ hơn.

Tài nguyên EndpointSlices khắc phục các sự cố này bằng cách chia tách tập hợp điểm cuối trên nhiều tài nguyên. Thay vì đặt tất cả các địa chỉ IP Pod vào một tài nguyên Điểm cuối duy nhất, Kubernetes chia địa chỉ cho nhiều đối tượng EndpointSlice khác nhau.  Theo mặc định, các đối tượng EndpointSlice được giới hạn ở 100 điểm cuối. Hãy cùng khám phá một kịch bản để hiểu rõ hơn về tác động của EndpointSlices. Hãy xem xét một Dịch vụ có 10.000 điểm cuối, điều này sẽ tạo ra 100 đối tượng EndpointSlice.  Nếu một trong các điểm cuối bị xóa (ví dụ: do sự kiện mở rộng quy mô), máy chủ API sẽ gửi đối tượng EndpointSlice bị ảnh hưởng đến từng nút. Việc gửi một EndpointSlice với 100 điểm cuối sẽ hiệu quả hơn nhiều so với việc gửi một tài nguyên Điểm cuối với hàng nghìn điểm cuối.

Tóm lại, tài nguyên EndpointSlices cải thiện khả năng mở rộng của Kubernetes bằng cách chia một số lượng lớn điểm cuối thành một tập hợp các đối tượng EndpointSlice.  Nếu bạn đang chạy một nền tảng có Dịch vụ với hàng trăm điểm cuối, bạn có thể được hưởng lợi từ các cải tiến EndpointSlice.  Tùy thuộc vào phiên bản Kubernetes của bạn, chức năng EndpointSlice được chọn tham gia. Nếu đang chạy Kubernetes v1.18, bạn phải đặt cờ tính năng trong kube-proxy để cho phép sử dụng tài nguyên EndpointSlice. Bắt đầu với Kubernetes v1.19, chức năng EndpointSlice sẽ được bật theo mặc định. **Chi tiết triển khai dịch vụ** Cho đến bây giờ, chúng ta đã nói về Dịch vụ, Điểm cuối và những gì chúng cung cấp cho khối lượng công việc trong cụm Kubernetes.  Nhưng Kubernetes triển khai Dịch vụ như thế nào?  Mọi chuyện diễn ra như thế nào?

Trong phần này, chúng ta sẽ thảo luận về các cách tiếp cận khác nhau có sẵn khi triển khai Dịch vụ trong Kubernetes.  Đầu tiên, chúng ta sẽ nói về kiến trúc tổng thể của kube-proxy. Tiếp theo, chúng ta sẽ xem xét các chế độ mặt phẳng dữ liệu kube-proxy khác nhau. Cuối cùng, chúng ta sẽ thảo luận về các lựa chọn thay thế cho kube-proxy, chẳng hạn như các plug-in CNI có khả năng đảm nhận trách nhiệm của kube-proxy.

**Proxy Kube** Kube-proxy là một tác nhân chạy trên mọi nút cụm. Nó chịu trách nhiệm chính trong việc cung cấp Dịch vụ cho các Pod chạy trên nút cục bộ. Nó đạt được điều này bằng cách xem máy chủ API để tìm Dịch vụ và Điểm cuối, đồng thời lập trình ngăn xếp mạng Linux (ví dụ: sử dụng iptables) để xử lý các gói tương ứng.

Trong lịch sử, kube-proxy hoạt động như một proxy mạng giữa các Pod chạy trên nút và Dịch vụ.  Đây là nơi mà tên kube-proxy xuất phát.  Tuy nhiên, khi dự án Kubernetes phát triển, kube-proxy không còn là proxy nữa mà trở thành một tác nhân nút hoặc mặt phẳng điều khiển cục bộ.

Kube-proxy hỗ trợ ba chế độ hoạt động: không gian người dùng, iptables và IPVS. Chế độ proxy vùng người dùng hiếm khi được sử dụng vì iptables và IPVS là những lựa chọn thay thế tốt hơn. Vì vậy, chúng tôi sẽ chỉ đề cập đến các chế độ iptables và IPVS trong các phần sau của chương này.

**Kube-proxy: chế độ iptables** Chế độ iptables là chế độ kube-proxy mặc định tại thời điểm viết bài (Kubernetes v1.18).  Có thể nói rằng chế độ iptables là chế độ phổ biến nhất trong các cài đặt cụm hiện nay.

Ở chế độ iptables, kube-proxy tận dụng tính năng dịch địa chỉ mạng (NAT) của iptables.

**Dịch vụ ClusterIP.**    Để hiện thực hóa Dịch vụ ClusterIP, kube-proxy lập trình bảng NAT của nhân Linux để thực hiện NAT đích (DNAT) trên các gói dành cho Dịch vụ. Quy tắc DNAT thay thế địa chỉ IP đích của gói bằng địa chỉ IP của điểm cuối Dịch vụ (địa chỉ IP Pod).  Sau khi được thay thế, mạng sẽ xử lý gói như thể nó được gửi ban đầu đến Pod.

Để tải lưu lượng cân bằng trên nhiều điểm cuối Dịch vụ, kube-proxy sử dụng nhiều chuỗi iptables:

*Chuỗi dịch vụ* Chuỗi cấp cao nhất chứa quy tắc cho từng Dịch vụ.  Mỗi quy tắc sẽ kiểm tra xem IP đích của gói có khớp với ClusterIP của Dịch vụ hay không. Nếu đúng như vậy, gói sẽ được gửi đến chuỗi dành riêng cho Dịch vụ.

*Chuỗi dành riêng cho dịch vụ* Mỗi Dịch vụ có chuỗi iptables của nó.  Chuỗi này chứa một quy tắc cho mỗi điểm cuối Dịch vụ. Mỗi quy tắc sử dụng tiện ích mở rộng iptables `statistic` để chọn ngẫu nhiên điểm cuối đích.  Mỗi điểm cuối có xác suất được chọn là 1/n, trong đó n là số điểm cuối.  Sau khi được chọn, gói sẽ được gửi đến chuỗi điểm cuối Dịch vụ.

*Chuỗi điểm cuối dịch vụ* Mỗi điểm cuối Dịch vụ có một chuỗi iptables thực hiện DNAT trên gói.

Danh sách các quy tắc iptables sau đây hiển thị một ví dụ về Dịch vụ ClusterIP. Dịch vụ được gọi là `nginx` và có ba điểm cuối (các quy tắc iptables không liên quan đã bị xóa để cho ngắn gọn):

```
$ iptables --list --table nat
Chain KUBE-SERVICES (2 references)
target     prot opt source               destination
KUBE-MARK-MASQ  tcp  -- !10.244.0.0/16        10.97.85.96
    /* default/nginx: cluster IP */ tcp dpt:80
KUBE-SVC-4N57TFCL4MD7ZTDA  tcp  --  anywhere             10.97.85.96
    /* default/nginx: cluster IP */ tcp dpt:80
KUBE-NODEPORTS  all  --  anywhere             anywhere
    /* kubernetes service nodeports; NOTE: this must be the last rule in
    this chain */ ADDRTYPE match dst-type LOCAL
```

```
Chain KUBE-SVC-4N57TFCL4MD7ZTDA (1 references)
target     prot opt source               destination
KUBE-SEP-VUJFIIOGYVVPH7Q4  all  --  anywhere    anywhere    /* default/nginx: */
    statistic mode random probability 0.33333333349
KUBE-SEP-Y42457KCQHG7FFWI  all  --  anywhere    anywhere    /* default/nginx: */
    statistic mode random probability 0.50000000000
KUBE-SEP-UOUQBAIW4Z676WKH  all  --  anywhere    anywhere    /* default/nginx: */
```

```
Chain KUBE-SEP-UOUQBAIW4Z676WKH (1 references)
target     prot opt source               destination
KUBE-MARK-MASQ  all  --  10.244.0.8    anywhere             /* default/nginx: */
DNAT       tcp  --  anywhere           anywhere             /* default/nginx: */
    tcp to:10.244.0.8:80
```

```
Chain KUBE-SEP-VUJFIIOGYVVPH7Q4 (1 references)
target     prot opt source               destination
KUBE-MARK-MASQ  all  --  10.244.0.108    anywhere           /* default/nginx: */
DNAT       tcp  --  anywhere             anywhere           /* default/nginx: */
    tcp to:10.244.0.108:80
```

```
Chain KUBE-SEP-Y42457KCQHG7FFWI (1 references)
target     prot opt source               destination
KUBE-MARK-MASQ  all  --  10.244.0.6           anywhere     /* default/nginx: */
DNAT       tcp  --  anywhere             anywhere          /* default/nginx: */
    tcp to:10.244.0.6:80
```

Đây là chuỗi cấp cao nhất.  Nó có các quy tắc cho tất cả các Dịch vụ trong cụm. Lưu ý cách quy tắc `KUBE-SVC-4N57TFCL4MD7ZTDA` chỉ định IP đích là 10,97,85,96. Đây là ClusterIP của dịch vụ `nginx`.

Đây là chuỗi Dịch vụ`nginx`. Lưu ý cách có một quy tắc cho mỗi điểm cuối Dịch vụ với xác suất phù hợp với quy tắc nhất định.

Chuỗi này tương ứng với một trong các điểm cuối Dịch vụ. (SEP là viết tắt của Điểm cuối dịch vụ.) Quy tắc cuối cùng trong chuỗi này là quy tắc thực hiện DNAT để chuyển tiếp gói đến điểm cuối (hoặc Pod).

**Dịch vụ NodePort và LoadBalancer.**    Khi nói đến Dịch vụ NodePort và LoadBalancer, kube-proxy định cấu hình các quy tắc iptables tương tự như các quy tắc được sử dụng cho Dịch vụ ClusterIP. Sự khác biệt chính là các quy tắc khớp với các gói dựa trên số cổng đích của chúng. Nếu chúng khớp nhau, quy tắc sẽ gửi gói đến chuỗi dành riêng cho Dịch vụ nơi diễn ra DNAT. Đoạn mã bên dưới hiển thị các quy tắc iptables cho Dịch vụ Node-Port có tên `nginx` đang nghe trên cổng 31767.

```
$ iptables --list --table nat
Chain KUBE-NODEPORTS (1 references)
target     prot opt source               destination
KUBE-MARK-MASQ  tcp  --  anywhere             anywhere      /* default/nginx: */
    tcp dpt:31767
KUBE-SVC-4N57TFCL4MD7ZTDA  tcp  --  anywhere     anywhere   /* default/nginx: */
    tcp dpt:31767
```

Kube-proxy lập trình các quy tắc iptables cho Dịch vụ NodePort trong chuỗi `KUBE-NODEPORTS`.

Nếu gói có `tcp: 31767` là cổng đích, nó sẽ được gửi đến chuỗi Dịch vụ cụ thể. Chuỗi này là chuỗi dành riêng cho Dịch vụ mà chúng ta đã thấy trong chú thích 2 trong đoạn mã trước đó.

Ngoài việc lập trình các quy tắc iptables, kube-proxy còn mở cổng được gán cho Dịch vụ NodePort và giữ nó ở trạng thái mở. Giữ cổng không có chức năng từ góc độ định tuyến. Nó chỉ ngăn chặn các quá trình khác yêu cầu nó.

Điều quan trọng cần cân nhắc khi sử dụng Dịch vụ NodePort và LoadBalancer là cài đặt chính sách lưu lượng truy cập bên ngoài của Dịch vụ. Chính sách lưu lượng truy cập bên ngoài xác định xem Dịch vụ định tuyến lưu lượng truy cập bên ngoài đến điểm cuối nút cục bộ (`externalTrafficPolicy:` `Local`) hay điểm cuối toàn cụm (`externalTrafficPolicy: Cluster`).  Mỗi chính sách đều có lợi ích và sự đánh đổi, như sẽ được thảo luận tiếp theo. Khi chính sách này được đặt thành `Local`, Dịch vụ sẽ định tuyến lưu lượng truy cập đến các điểm cuối (Pod) chạy trên nút nhận lưu lượng. Định tuyến đến điểm cuối cục bộ có hai lợi ích quan trọng. Đầu tiên, không có SNAT liên quan nên IP nguồn được giữ nguyên, sẵn sàng cho khối lượng công việc.  Và thứ hai, bạn sẽ không gặp phải bước nhảy mạng bổ sung nào khi chuyển tiếp lưu lượng truy cập đến một nút khác. Như đã nói, chính sách `Local` cũng có những nhược điểm. Về cơ bản, lưu lượng truy cập đến nút thiếu điểm cuối Dịch vụ sẽ bị loại bỏ.  Vì lý do này, chính sách `Local` thường được kết hợp với bộ cân bằng tải bên ngoài để kiểm tra tình trạng của các nút. Khi nút không có điểm cuối cho Dịch vụ, bộ cân bằng tải sẽ không gửi lưu lượng truy cập đến nút, do rằng việc kiểm tra sức khỏe không thành công. Hình 6-6 minh họa chức năng này. Một nhược điểm khác của chính sách `Local` là khả năng tải ứng dụng không cân bằng. Ví dụ: nếu một nút có ba điểm cuối Dịch vụ thì mỗi điểm cuối sẽ nhận được 33% lưu lượng truy cập. Nếu một nút khác có một điểm cuối duy nhất, nó sẽ nhận được 100% lưu lượng. Sự mất cân bằng này có thể được giảm thiểu bằng cách phổ biến các Pod với các quy tắc chống mối quan hệ hoặc sử dụng DaemonSet để lên lịch cho các Pod.

![Hình](/img/p164-43.jpg)

*Hình 6-6. Dịch vụ LoadBalancer với* `Local` *chính sách lưu lượng truy cập bên* *ngoài. Bộ cân bằng tải bên ngoài chạy kiểm tra tình trạng của các nút. Bất kỳ nút* *nào không có điểm cuối Dịch vụ sẽ bị xóa khỏi nhóm phụ trợ của bộ cân bằng tải.*

Nếu bạn có Dịch vụ xử lý rất nhiều lưu lượng truy cập bên ngoài thì việc sử dụng chính sách bên ngoài `Local` thường là lựa chọn phù hợp. Tuy nhiên, nếu bạn không có sẵn bộ cân bằng tải, bạn nên sử dụng `Cluster` chính sách lưu lượng truy cập bên ngoài. Với chính sách này, lưu lượng truy cập được cân bằng tải trên tất cả các điểm cuối trong cụm, như trong Hình 6-7. Như bạn có thể tưởng tượng, việc cân bằng tải dẫn đến mất IP nguồn do SNAT.  Nó cũng có thể dẫn đến một bước nhảy mạng bổ sung. Tuy nhiên, chính sách `Cluster` không giảm lưu lượng truy cập bên ngoài, bất kể Pod điểm cuối đang chạy ở đâu.

![Hình](/img/p165-44.jpg)

*Hình 6-7. Dịch vụ LoadBalancer với* `Cluster` *chính sách lưu lượng truy cập bên ngoài.* *Các nút không có điểm cuối nút-cục bộ sẽ chuyển tiếp lưu lượng đến điểm cuối trên nút* *khác.*

**Theo dõi kết nối (conntrack).**    Khi ngăn xếp mạng của kernel thực hiện DNAT trên gói được gửi đến Dịch vụ, nó sẽ thêm một mục vào bảng theo dõi kết nối (conn-track).  Bảng theo dõi bản dịch được thực hiện để nó được áp dụng cho bất kỳ gói bổ sung nào có đích đến cùng một Dịch vụ. Bảng này cũng được sử dụng để loại bỏ NAT khỏi các gói phản hồi trước khi gửi chúng đến Pod nguồn.

Mỗi mục trong bảng ánh xạ giao thức trước NAT, IP nguồn, cổng nguồn, IP đích và cổng đích vào giao thức sau NAT, IP nguồn, cổng nguồn, IP đích và cổng đích. (Các mục nhập bao gồm thông tin bổ sung nhưng không liên quan trong ngữ cảnh này.) Hình 6-8 mô tả một mục nhập trong bảng theo dõi kết nối từ Pod (`192.168.0.9`) đến Dịch vụ (`10.96.0.14`). Lưu ý cách IP đích và cổng thay đổi sau DNAT.

![Hình](/img/p165-45.jpg)

*Hình 6-8. Mục nhập bảng theo dõi kết nối (conntrack) theo dõi kết nối từ Pod* *(*`192.168.0.9`*) đến Dịch vụ (*`10.96.0.14`*).*

Khi bảng conntrack đầy, kernel bắt đầu loại bỏ hoặc từ chối các kết nối, điều này có thể gây ra vấn đề đối với một số ứng dụng. Nếu bạn đang chạy khối lượng công việc xử lý nhiều kết nối và nhận thấy sự cố kết nối, bạn có thể cần phải điều chỉnh kích thước tối đa của bảng conntrack trên các nút của mình.  Quan trọng hơn, bạn nên theo dõi việc sử dụng bảng conntrack và cảnh báo khi bảng gần đầy.

**Lễ hội hóa trang.**    Bạn có thể nhận thấy rằng chúng tôi đã xem qua `KUBE-MARK-MASQ` quy tắc iptables được liệt kê trong các ví dụ trước. Các quy tắc này được áp dụng cho các gói đến một nút từ bên ngoài cụm.  Để định tuyến các gói như vậy một cách chính xác, kết cấu Dịch vụ cần giả mạo/nguồn NAT các gói khi chuyển tiếp chúng đến một nút khác. Nếu không, các gói phản hồi sẽ chứa địa chỉ IP của Pod đã xử lý yêu cầu.  IP Pod trong gói sẽ gây ra sự cố kết nối vì máy khách bắt đầu kết nối đến nút chứ không phải Pod.

Giả mạo cũng được sử dụng để thoát ra khỏi cụm. Khi Pod kết nối với các dịch vụ bên ngoài, IP nguồn phải là địa chỉ IP của nút nơi Pod đang chạy thay vì IP Pod. Nếu không, mạng sẽ loại bỏ các gói phản hồi vì chúng sẽ có IP Pod làm địa chỉ IP đích.

**Các mối quan ngại về hiệu suất.**    Chế độ iptables đã phục vụ và tiếp tục phục vụ tốt các cụm Kubernetes.  Như đã nói, bạn nên lưu ý một số hạn chế về hiệu suất và khả năng mở rộng vì những hạn chế này có thể phát sinh khi triển khai cụm lớn. Dựa vào cấu trúc của các quy tắc iptables và cách chúng hoạt động, bất cứ khi nào Pod thiết lập kết nối mới với Dịch vụ, gói ban đầu sẽ đi qua các quy tắc iptables cho đến khi khớp với một trong các quy tắc đó. Trong trường hợp xấu nhất, gói cần phải đi qua toàn bộ tập hợp các quy tắc iptables.

Chế độ iptables gặp phải độ phức tạp về thời gian O(n) khi xử lý các gói. Nói cách khác, chế độ iptables chia tỷ lệ tuyến tính với số lượng Dịch vụ trong cụm. Khi số lượng Dịch vụ tăng lên, hiệu suất kết nối với Dịch vụ sẽ kém hơn.

Có lẽ quan trọng hơn, các bản cập nhật quy tắc iptables cũng bị ảnh hưởng ở quy mô lớn. Vì các quy tắc của iptables không tăng dần nên kube-proxy cần ghi ra toàn bộ bảng cho mỗi lần cập nhật.  Trong một số trường hợp, những cập nhật này thậm chí có thể mất vài phút để hoàn thành, điều này có nguy cơ gửi lưu lượng truy cập đến các điểm cuối cũ. Hơn nữa, kube-proxy cần giữ khóa iptables (`/run/xtables.lock`) trong các bản cập nhật này, điều này có thể gây ra sự tranh chấp với các quy trình khác cần cập nhật quy tắc iptables, chẳng hạn như trình cắm CNI.

Chia tỷ lệ tuyến tính là một đặc tính không mong muốn của bất kỳ hệ thống nào. Như đã nói, dựa trên các thử nghiệm do cộng đồng Kubernetes thực hiện, bạn sẽ không nhận thấy bất kỳ sự suy giảm hiệu suất nào trừ khi bạn đang chạy các cụm có hàng chục nghìn Dịch vụ. Tuy nhiên, nếu bạn đang hoạt động ở quy mô đó, bạn có thể hưởng lợi từ chế độ IPVS trong kube-proxy, chúng tôi sẽ thảo luận trong phần sau.

### Cập nhật luân phiên và điều chỉnh dịch vụ

Một vấn đề thú vị với Dịch vụ là lỗi yêu cầu không mong muốn trong quá trình cập nhật ứng dụng. Mặc dù sự cố này ít phổ biến hơn trong môi trường phát triển nhưng nó có thể xuất hiện trong các cụm sản xuất đang lưu trữ nhiều khối lượng công việc.

Mấu chốt của vấn đề là bản chất phân tán của Kubernetes. Như chúng ta đã thảo luận trong chương này, nhiều thành phần phối hợp với nhau để làm cho Dịch vụ hoạt động trong Kubernetes, chủ yếu là Bộ điều khiển điểm cuối và kube-proxy.

Khi một Pod bị xóa, điều sau đây sẽ xảy ra đồng thời:

- Kubelet bắt đầu trình tự tắt Pod. Nó gửi tín hiệu SIGTERM đến khối lượng công việc và đợi cho đến khi nó kết thúc. Nếu quy trình tiếp tục chạy sau khoảng thời gian tắt tạm thời, kubelet sẽ gửi SIGKILL để buộc chấm dứt khối lượng công việc.
- Bộ điều khiển Endpoints nhận được sự kiện theo dõi xóa Pod, sự kiện này sẽ kích hoạt việc xóa địa chỉ IP Pod khỏi tài nguyên Endpoints. Sau khi tài nguyên Điểm cuối được cập nhật, kube-proxy sẽ xóa địa chỉ IP khỏi quy tắc iptables (hoặc dịch vụ ảo IPVS).

Đây là một cuộc đua hệ thống phân tán cổ điển. Lý tưởng nhất là bộ điều khiển Điểm cuối và proxy kube hoàn thành các bản cập nhật của chúng trước khi Pod thoát. Tuy nhiên, việc đặt hàng không được đảm bảo vì các quy trình công việc này đang chạy đồng thời. Có khả năng khối lượng công việc sẽ thoát (và do đó ngừng chấp nhận yêu cầu) trước khi kube-proxy trên mỗi nút loại bỏ Pod khỏi danh sách các điểm cuối hoạt động.  Khi điều này xảy ra, các yêu cầu đang thực hiện sẽ không thành công vì chúng được chuyển đến một Pod không còn chạy nữa. Để giải quyết vấn đề này, Kubernetes sẽ phải đợi cho đến khi tất cả các proxy kube cập nhật xong điểm cuối trước khi dừng khối lượng công việc, nhưng điều này không khả thi. Ví dụ: nó sẽ xử lý trường hợp một nút không khả dụng như thế nào? Như đã nói, chúng tôi đã sử dụng trình xử lý SIGTERM và `sleep` móc pre-stop để giảm thiểu vấn đề này trong thực tế.

**Kube-proxy: Chế độ máy chủ ảo IP (IPVS)**

IPVS là công nghệ cân bằng tải được tích hợp trong nhân Linux.  Kubernetes đã thêm hỗ trợ cho IPVS trong kube-proxy để giải quyết các hạn chế về khả năng mở rộng và các vấn đề về hiệu suất của chế độ iptables.

Như đã thảo luận trong phần trước, chế độ iptables sử dụng các quy tắc iptables để triển khai Dịch vụ Kubernetes. Các quy tắc iptables được lưu trữ trong một danh sách, các gói tin này cần phải đi qua toàn bộ trong trường hợp xấu nhất.  IPVS không gặp phải vấn đề này vì ban đầu nó được thiết kế cho các trường hợp sử dụng cân bằng tải. Việc triển khai IPVS trong nhân Linux sử dụng bảng băm để tìm đích của gói. Thay vì duyệt qua danh sách Dịch vụ khi kết nối mới được thiết lập, IPVS ngay lập tức tìm thấy Pod đích dựa trên địa chỉ IP Dịch vụ.

Hãy thảo luận về cách kube-proxy trong chế độ IPVS xử lý từng loại Dịch vụ Kubernetes.

**Dịch vụ ClusterIP.**    Khi xử lý các Dịch vụ có ClusterIP, kube-proxy ở chế độ `ipvs` sẽ thực hiện một số việc. Đầu tiên, nó thêm địa chỉ IP của Dịch vụ ClusterIP vào giao diện mạng giả trên nút có tên `kube-ipvs0`, như được hiển thị trong đoạn mã sau:

```
$ ip address show dev kube-ipvs0
28: kube-ipvs0: <BROADCAST,NOARP> mtu 1500 qdisc noop state DOWN group default
    link/ether 96:96:1b:36:32:de brd ff:ff:ff:ff:ff:ff
    inet 10.110.34.183/32 brd 10.110.34.183 scope global kube-ipvs0
       valid_lft forever preferred_lft forever
    inet 10.96.0.10/32 brd 10.96.0.10 scope global kube-ipvs0
       valid_lft forever preferred_lft forever
    inet 10.96.0.1/32 brd 10.96.0.1 scope global kube-ipvs0
       valid_lft forever preferred_lft forever
```

Sau khi cập nhật giao diện giả, kube-proxy tạo một dịch vụ ảo IPVS với địa chỉ IP của Dịch vụ ClusterIP. Cuối cùng, đối với mỗi điểm cuối Dịch vụ, nó sẽ thêm một máy chủ IPVS thực vào dịch vụ ảo IPVS.  Đoạn mã sau hiển thị dịch vụ ảo IPVS và máy chủ thực cho Dịch vụ ClusterIP với ba điểm cuối:

```
$ ipvsadm --list --numeric --tcp-service 10.110.34.183:80
Prot LocalAddress:Port Scheduler Flags
  -> RemoteAddress:Port           Forward Weight ActiveConn InActConn
TCP  10.110.34.183:80 rr
  -> 192.168.89.153:80            Masq    1      0          0
  -> 192.168.89.154:80            Masq    1      0          0
  -> 192.168.89.155:80            Masq    1      0          0
```

Đây là dịch vụ ảo IPVS. Địa chỉ IP của nó là địa chỉ IP của Dịch vụ ClusterIP.

Đây là một trong những máy chủ IPVS thực sự.  Nó tương ứng với một trong các điểm cuối Dịch vụ (Pod).

**Dịch vụ NodePort và LoadBalancer.**    Đối với Dịch vụ NodePort và LoadBalancer, kube- proxy tạo dịch vụ ảo IPVS cho IP cụm của Dịch vụ. Kube-proxy cũng vậy creates an IPVS virtual service for each of the node’s IP addresses and the loopback address. For example, the following snippet shows a listing of the IPVS virtual serv‐ ices created for a NodePort Service listening on TCP port 30737:

```
ipvsadm --list --numeric
IP Virtual Server version 1.2.1 (size=4096)
Prot LocalAddress:Port Scheduler Flags
  -> RemoteAddress:Port           Forward Weight ActiveConn InActConn
TCP  10.0.99.67:30737 rr
  -> 192.168.89.153:80            Masq    1      0          0
  -> 192.168.89.154:80            Masq    1      0          0
  -> 192.168.89.155:80            Masq    1      0          0
TCP  10.110.34.183:80 rr
  -> 192.168.89.153:80            Masq    1      0          0
  -> 192.168.89.154:80            Masq    1      0          0
  -> 192.168.89.155:80            Masq    1      0          0
TCP  127.0.0.1:30737 rr
  -> 192.168.89.153:80            Masq    1      0          0
  -> 192.168.89.154:80            Masq    1      0          0
  -> 192.168.89.155:80            Masq    1      0          0
TCP  192.168.246.64:30737 rr
  -> 192.168.89.153:80            Masq    1      0          0
  -> 192.168.89.154:80            Masq    1      0          0
  -> 192.168.89.155:80            Masq    1      0          0
```

IPVS virtual service listening on the node’s IP address.

IPVS virtual service listening on the Service’s cluster IP address.

IPVS virtual service listening on `localhost`.

IPVS virtual service listening on a secondary network interface on the node.

### Running without kube-proxy

Historically, kube-proxy has been a staple in all Kubernetes deployments. It is a vital component that makes Kubernetes Services work. As the community evolves, how‐ ever, we could start seeing Kubernetes deployments that do not have kube-proxy run‐ ning. How is this possible? What handles Services instead?

With the advent of extended Berkeley Packet Filters (eBPF), CNI plug-ins such as Cilium and Calico can absorb kube-proxy’s responsibilities. Instead of handling Serv‐ ices with iptables or IPVS, the CNI plug-ins program Services right into the Pod net‐ working data plane. Using eBPF improves the performance and scalability of Services in Kubernetes, given that the eBPF implementation uses hash tables for endpoint lookups. It also improves Service update processing, as it can handle individual Ser‐ vice updates efficiently.

Loại bỏ nhu cầu về kube-proxy và tối ưu hóa Định tuyến dịch vụ là một thành tựu xứng đáng, đặc biệt đối với những hoạt động ở quy mô lớn. Tuy nhiên, vẫn còn quá sớm để áp dụng các giải pháp này vào sản xuất.  Ví dụ: việc triển khai Cilium yêu cầu các phiên bản kernel mới hơn để hỗ trợ triển khai kube-proxy-less (tại thời điểm viết bài, phiên bản Cilium mới nhất là `v1.8`).  Tương tự, nhóm Calico không khuyến khích sử dụng eBPF trong sản xuất vì nó vẫn ở dạng bản xem trước công nghệ. (Tại thời điểm viết bài, phiên bản calico mới nhất là `v3.15.1`.) Theo thời gian, chúng tôi hy vọng sẽ thấy việc thay thế kube-proxy trở nên phổ biến hơn.  Cilium thậm chí còn hỗ trợ chạy các khả năng thay thế proxy của nó cùng với các plug-in CNI khác (được gọi là chuỗi CNI).

### Khám phá dịch vụ

Khám phá dịch vụ cung cấp cơ chế cho các ứng dụng khám phá các dịch vụ có sẵn trên mạng. Mặc dù không phải là vấn đề *định tuyến* nhưng việc khám phá dịch vụ có liên quan mật thiết đến Dịch vụ Kubernetes.

Các nhóm nền tảng có thể tự hỏi liệu họ có cần giới thiệu một hệ thống khám phá dịch vụ chuyên dụng cho một cụm hay không, chẳng hạn như Consul.  Mặc dù có thể nhưng điều này thường không cần thiết vì Kubernetes cung cấp dịch vụ khám phá cho tất cả khối lượng công việc đang chạy trong cụm. Trong phần này, chúng ta sẽ thảo luận về các cơ chế khám phá dịch vụ khác nhau có sẵn trong Kubernetes: khám phá dịch vụ dựa trên DNS, khám phá dịch vụ dựa trên API và khám phá dịch vụ dựa trên biến môi trường.

**Sử dụng DNS** Kubernetes cung cấp dịch vụ khám phá qua DNS cho khối lượng công việc chạy bên trong cụm.  Việc triển khai Kubernetes phù hợp chạy máy chủ DNS tích hợp với API Kubernetes.  Máy chủ DNS phổ biến nhất được sử dụng hiện nay là CoreDNS, một máy chủ DNS có thể mở rộng, mã nguồn mở.

CoreDNS theo dõi tài nguyên trong máy chủ API Kubernetes. Đối với mỗi Dịch vụ Kubernetes, CoreDNS tạo một bản ghi DNS có định dạng sau: `<service-` `name>.<namespace-name>.svc.cluster.local`.  Ví dụ: Dịch vụ có tên `nginx` trong Không gian tên `default` nhận bản ghi DNS `nginx.default.svc.cluster.local`. Nhưng làm thế nào Pod có thể sử dụng các bản ghi DNS này?

Để kích hoạt tính năng khám phá dịch vụ dựa trên DNS, Kubernetes định cấu hình CoreDNS làm trình phân giải DNS cho Pod.  Khi thiết lập hộp cát của Pod, kubelet ghi  */etc/ resolv.conf* chỉ định CoreDNS làm máy chủ tên và đưa tệp cấu hình vào vùng chứa. Tệp */etc/resolv.conf* của Pod trông giống như thế này:

```
$ cat /etc/resolv.conf
search default.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.96.0.10
options ndots:5
```

Với cấu hình này, Pod gửi truy vấn DNS tới CoreDNS bất cứ khi nào chúng cố gắng kết nối với Dịch vụ theo tên.

Một thủ thuật thú vị khác trong cấu hình trình phân giải là việc sử dụng `ndots` và `search` để đơn giản hóa các truy vấn DNS. Khi Pod muốn tiếp cận một Dịch vụ tồn tại trong cùng một Không gian tên, nó có thể sử dụng tên của Dịch vụ làm tên miền thay vì tên miền đủ điều kiện (`nginx.default.svc.cluster.local`):

```
$ nslookup nginx
Server:
             10.96.0.10
Address:
             10.96.0.10#53
```

```
Name:
       nginx.default.svc.cluster.local
Address: 10.110.34.183
```

Tương tự, khi một Pod muốn tiếp cận một Dịch vụ trong một Không gian tên khác, nó có thể làm như vậy bằng cách thêm tên Không gian tên vào tên Dịch vụ:

```
$ nslookup nginx.default
Server:
             10.96.0.10
Address:
             10.96.0.10#53
```

```
Name:
       nginx.default.svc.cluster.local
Address: 10.110.34.183
```

Một điều cần cân nhắc với cấu hình `ndots` là tác động của nó đối với các ứng dụng giao tiếp với các dịch vụ bên ngoài cụm. Tham số `ndots` chỉ định số lượng dấu chấm phải xuất hiện trong một tên miền để nó được coi là tên tuyệt đối hoặc đủ điều kiện. Khi phân giải một tên không đủ điều kiện, hệ thống sẽ thử nhiều cách tra cứu khác nhau bằng cách sử dụng các mục trong thông số `search`, như trong ví dụ sau.  Do đó, khi các ứng dụng phân giải các tên bên ngoài của cụm không đủ điều kiện, trình phân giải sẽ tham khảo ý kiến máy chủ DNS của cụm với nhiều yêu cầu vô ích trước khi cố gắng phân giải tên dưới dạng tên tuyệt đối. Để tránh vấn đề này, bạn có thể sử dụng tên miền đủ điều kiện trong ứng dụng của mình bằng cách thêm `.` vào cuối tên. Ngoài ra, bạn có thể điều chỉnh cấu hình DNS của Pod thông qua trường `dnsConfig` trong thông số kỹ thuật của Pod.

Đoạn mã sau đây cho thấy tác động của cấu hình `ndots` đối với các Pod phân giải tên bên ngoài. Lưu ý cách phân giải tên có ít dấu chấm hơn `ndots` được định cấu hình sẽ dẫn đến nhiều truy vấn DNS, trong khi việc phân giải tên tuyệt đối sẽ dẫn đến một truy vấn duy nhất:

```
$ nslookup -type=A google.com -debug | grep QUESTIONS -A1
  QUESTIONS:
google.com.default.svc.cluster.local, type = A, class = IN
--
  QUESTIONS:
google.com.svc.cluster.local, type = A, class = IN
--
```

```
  QUESTIONS:
google.com.cluster.local, type = A, class = IN
--
  QUESTIONS:
google.com, type = A, class = IN
```

```
$ nslookup -type=A -debug google.com. | grep QUESTIONS -A1
  QUESTIONS:
google.com, type = A, class = IN
```

Cố gắng giải quyết tên có ít hơn 5 dấu chấm (không đủ điều kiện). Trình phân giải thực hiện nhiều tra cứu, mỗi tra cứu cho mỗi mục trong trường `search` của */etc/resolv.conf*. Cố gắng giải quyết một tên đủ điều kiện. Trình phân giải thực hiện một lần tra cứu.

Nhìn chung, việc khám phá dịch vụ qua DNS cực kỳ hữu ích vì nó giảm bớt rào cản cho các ứng dụng tương tác với Dịch vụ Kubernetes.

### Sử dụng API Kubernetes

Một cách khác để khám phá Dịch vụ trong Kubernetes là sử dụng API Kubernetes. Cộng đồng duy trì nhiều thư viện máy khách Kubernetes khác nhau bằng các ngôn ngữ khác nhau, bao gồm Go, Java, Python và các ngôn ngữ khác. Một số khung ứng dụng, chẳng hạn như Spring, cũng hỗ trợ khám phá dịch vụ thông qua API Kubernetes. Việc sử dụng API Kubernetes để khám phá dịch vụ có thể hữu ích trong các tình huống cụ thể. Ví dụ: nếu ứng dụng của bạn cần biết các thay đổi của điểm cuối Dịch vụ ngay khi chúng xảy ra, chúng sẽ được hưởng lợi từ việc xem API.

Nhược điểm chính của việc thực hiện khám phá dịch vụ thông qua API Kubernetes là bạn kết hợp chặt chẽ ứng dụng với nền tảng cơ bản.  Lý tưởng nhất là các ứng dụng không được biết đến nền tảng này. Nếu bạn chọn sử dụng API Kubernetes để khám phá dịch vụ, hãy xem xét việc xây dựng giao diện tóm tắt các chi tiết Kubernetes khỏi logic nghiệp vụ của bạn.

### Sử dụng biến môi trường

Kubernetes đưa các biến môi trường vào Pod để tạo điều kiện khám phá dịch vụ. Đối với mỗi Dịch vụ, Kubernetes đặt nhiều biến môi trường theo định nghĩa Dịch vụ. Các biến môi trường cho `nginx` Dịch vụ ClusterIP nghe trên cổng 80 trông như sau:

```
NGINX_PORT_80_TCP_PORT=80
NGINX_SERVICE_HOST=10.110.34.183
NGINX_PORT=tcp://10.110.34.183:80
NGINX_PORT_80_TCP=tcp://10.110.34.183:80
NGINX_PORT_80_TCP_PROTO=tcp
NGINX_SERVICE_PORT=80
NGINX_PORT_80_TCP_ADDR=10.110.34.183
```

Nhược điểm của phương pháp này là không thể cập nhật các biến môi trường nếu không khởi động lại Pod. Vì vậy, Services phải được cài đặt trước khi Pod khởi động.

## Hiệu suất dịch vụ DNS

Như đã đề cập trong phần trước, việc cung cấp dịch vụ khám phá dựa trên DNS cho khối lượng công việc trên nền tảng của bạn là rất quan trọng. Khi kích thước cụm và số lượng ứng dụng của bạn tăng lên, dịch vụ DNS có thể trở thành nút cổ chai. Trong phần này, chúng tôi sẽ thảo luận về các kỹ thuật bạn có thể sử dụng để cung cấp dịch vụ DNS hiệu quả.

**Bộ đệm DNS trên mỗi nút** Cộng đồng Kubernetes duy trì một tiện ích bổ sung bộ đệm DNS có tên là NodeLocal DNSCache.  Tiện ích bổ sung chạy bộ đệm DNS trên mỗi nút để giải quyết nhiều vấn đề. Đầu tiên, bộ đệm làm giảm độ trễ của việc tra cứu DNS, do khối lượng công việc nhận được câu trả lời từ bộ đệm cục bộ (giả sử có lần truy cập bộ đệm) thay vì liên hệ với máy chủ DNS (có thể trên một nút khác).  Thứ hai, tải trên máy chủ CoreDNS giảm xuống do khối lượng công việc luôn tận dụng bộ đệm. Cuối cùng, trong trường hợp thiếu bộ đệm, bộ đệm DNS cục bộ sẽ nâng cấp truy vấn DNS lên TCP khi liên hệ với dịch vụ DNS trung tâm.  Sử dụng TCP thay vì UDP sẽ cải thiện độ tin cậy của truy vấn DNS.

Bộ đệm DNS chạy dưới dạng DaemonSet trên cụm. Mỗi bản sao của bộ đệm DNS sẽ chặn các truy vấn DNS bắt nguồn từ nút của chúng. Không cần thay đổi mã ứng dụng hoặc cấu hình để sử dụng bộ đệm. Kiến trúc cấp độ nút của tiện ích bổ sung NodeLocal DNSCache được mô tả trong Hình 6-9.

![Hình](/img/p173-46.jpg)

*Hình 6-9. Kiến trúc cấp nút của tiện ích bổ sung NodeLocal DNSCache. Bộ đệm* *DNS chặn các truy vấn DNS và phản hồi ngay lập tức nếu có sự cố xảy ra với bộ* *đệm. Trong trường hợp thiếu bộ đệm, bộ đệm DNS sẽ chuyển tiếp truy vấn đến dịch* *vụ DNS cụm.*

**Tự động mở rộng quy mô triển khai máy chủ DNS** Ngoài việc chạy bộ đệm DNS cục bộ nút trong cụm của bạn, bạn có thể tự động mở rộng quy mô Triển khai DNS theo kích thước của cụm.  Lưu ý rằng chiến lược này không tận dụng Bộ chia tỷ lệ tự động của Pod ngang. Thay vào đó, nó sử dụng Bộ chia tỷ lệ tự động theo tỷ lệ cụm, giúp chia tỷ lệ khối lượng công việc dựa trên số lượng nút trong cụm.

Bộ chia tỷ lệ tự động theo cụm chạy dưới dạng Pod trong cụm. Nó có cờ cấu hình để đặt khối lượng công việc cần tự động điều chỉnh quy mô. Để tự động chia tỷ lệ DNS, bạn phải đặt cờ mục tiêu thành Triển khai CoreDNS (hoặc kube-dns).  Sau khi chạy, trình chia tỷ lệ tự động sẽ thăm dò máy chủ API cứ sau 10 giây (theo mặc định) để lấy số nút và lõi CPU trong cụm.  Sau đó, nó điều chỉnh số lượng bản sao trong Triển khai CoreDNS nếu cần. Số lượng bản sao mong muốn được điều chỉnh bởi tỷ lệ bản sao trên nút hoặc tỷ lệ bản sao trên lõi có thể định cấu hình.  Tỷ lệ sử dụng tùy thuộc vào khối lượng công việc của bạn và mức độ sử dụng DNS của chúng.

Trong hầu hết các trường hợp, sử dụng bộ đệm DNS cục bộ nút là đủ để cung cấp dịch vụ DNS đáng tin cậy.  Tuy nhiên, tự động chia tỷ lệ DNS là một chiến lược khác mà bạn có thể sử dụng khi tự động chia tỷ lệ các cụm có phạm vi nút tối thiểu và tối đa đủ rộng.

### Xâm nhập

Như chúng ta đã thảo luận trong Chương 5, khối lượng công việc chạy trong Kubernetes thường không thể truy cập được từ bên ngoài cụm. Đây không phải là vấn đề nếu ứng dụng của bạn không có ứng dụng khách bên ngoài. Khối lượng công việc hàng loạt là một ví dụ tuyệt vời về các ứng dụng như vậy. Tuy nhiên, trên thực tế, hầu hết các triển khai Kubernetes đều lưu trữ các dịch vụ web có người dùng cuối.

Ingress là một cách tiếp cận để hiển thị các dịch vụ đang chạy trong Kubernetes cho các máy khách bên ngoài cụm. Mặc dù Kubernetes không hoàn thành API Ingress ngay lập tức, nhưng đây là một phần quan trọng trong bất kỳ nền tảng dựa trên Kubernetes nào. Không có gì lạ khi các ứng dụng Kubernetes và tiện ích bổ sung cụm có sẵn dự kiến rằng bộ điều khiển Ingress đang chạy trong cụm. Hơn nữa, các nhà phát triển của bạn sẽ cần nó để có thể chạy ứng dụng của họ thành công trong Kubernetes. Phần này nhằm mục đích hướng dẫn bạn những điều bạn phải cân nhắc khi triển khai Ingress trên nền tảng của mình.  Chúng tôi sẽ xem xét API Ingress, các mẫu lưu lượng truy cập xâm nhập phổ biến nhất mà bạn sẽ gặp phải và vai trò quan trọng của bộ điều khiển Ingress trong nền tảng dựa trên Kubernetes.  Chúng ta cũng sẽ thảo luận về các cách khác nhau để triển khai bộ điều khiển Ingress và sự cân bằng giữa chúng. Cuối cùng, chúng tôi sẽ giải quyết những thách thức chung mà bạn có thể gặp phải và khám phá những tích hợp hữu ích với các công cụ khác trong hệ sinh thái.

### Trường hợp xâm nhập

Dịch vụ Kubernetes đã cung cấp các cách định tuyến lưu lượng truy cập đến Pod, vậy tại sao bạn lại cần một chiến lược bổ sung để đạt được điều tương tự?  Mặc dù chúng tôi là người hâm mộ việc giữ cho nền tảng đơn giản nhưng thực tế là Dịch vụ có những hạn chế và nhược điểm quan trọng:

*Khả năng định tuyến hạn chế* Dịch vụ định tuyến lưu lượng truy cập theo IP đích và cổng của yêu cầu gửi đến. Điều này có thể hữu ích cho các ứng dụng nhỏ và tương đối đơn giản, nhưng nó nhanh chóng bị hỏng đối với các ứng dụng dựa trên vi dịch vụ quan trọng hơn. Những loại ứng dụng này yêu cầu tính năng định tuyến thông minh hơn và các khả năng nâng cao khác.

*Chi phí* Nếu bạn đang chạy trong môi trường đám mây, mỗi Dịch vụ LoadBalancer trong cụm của bạn sẽ tạo một bộ cân bằng tải bên ngoài, chẳng hạn như ELB trong trường hợp AWS. Việc chạy một bộ cân bằng tải riêng cho từng Dịch vụ trong nền tảng của bạn có thể nhanh chóng trở nên tốn kém.

Ingress giải quyết cả hai hạn chế này. Thay vì bị giới hạn ở lớp 3/4 của mô hình OSI, Ingress cung cấp khả năng định tuyến và cân bằng tải ở lớp 7. Nói cách khác, Ingress hoạt động ở lớp ứng dụng, dẫn đến các tính năng định tuyến nâng cao hơn.

Một lợi ích khác của Ingress là nó loại bỏ nhu cầu có nhiều bộ cân bằng tải hoặc nhiều điểm vào nền tảng. Do các khả năng định tuyến nâng cao có sẵn trong Ingress, chẳng hạn như khả năng định tuyến các yêu cầu HTTP dựa trên tiêu đề `Host`, bạn có thể định tuyến tất cả lưu lượng truy cập dịch vụ đến một điểm vào duy nhất và để bộ điều khiển Ingress đảm nhiệm việc phân kênh lưu lượng. Điều này làm giảm đáng kể chi phí đưa lưu lượng truy cập vào nền tảng của bạn.

Khả năng có một điểm xâm nhập duy nhất vào nền tảng cũng làm giảm độ phức tạp của việc triển khai không có đám mây. Thay vì phải quản lý nhiều bộ cân bằng tải bên ngoài với vô số Dịch vụ NodePort, bạn có thể vận hành một bộ cân bằng tải bên ngoài duy nhất để định tuyến lưu lượng truy cập đến bộ điều khiển Ingress.

Mặc dù Ingress giải quyết được hầu hết các nhược điểm liên quan đến Dịch vụ Kubernetes, nhưng nhược điểm sau vẫn cần thiết. Bản thân bộ điều khiển xâm nhập chạy bên trong nền tảng và do đó cần được tiếp xúc với các máy khách tồn tại bên ngoài. Và bạn có thể sử dụng Dịch vụ (NodePort hoặc LoadBalancer) để làm như vậy. Ngoài ra, hầu hết các bộ điều khiển Ingress đều tỏa sáng khi cân bằng tải lưu lượng HTTP. Nếu muốn lưu trữ các ứng dụng sử dụng các giao thức khác, bạn có thể phải sử dụng Dịch vụ cùng với Ingress, tùy thuộc vào khả năng của bộ điều khiển Ingress của bạn.

## API đầu vào

API Ingress cho phép các nhóm ứng dụng hiển thị các dịch vụ của họ và định cấu hình định tuyến yêu cầu theo nhu cầu của họ. Do Ingress tập trung vào định tuyến HTTP nên tài nguyên API Ingress cung cấp các cách khác nhau để định tuyến lưu lượng truy cập tùy theo thuộc tính của các yêu cầu HTTP đến.

Một kỹ thuật định tuyến phổ biến là định tuyến lưu lượng theo tiêu đề `Host` của các yêu cầu HTTP.  Ví dụ: với cấu hình Ingress sau đây, các yêu cầu HTTP có tiêu đề `Host` được đặt thành `bookhotels.com` được định tuyến đến một dịch vụ, trong khi các yêu cầu có đích đến `bookflights.com` được định tuyến đến một dịch vụ khác:

```
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: hotels-ingress
spec:
  rules:
  - host: bookhotels.com
    http:
      paths:
      - path: /
        backend:
          serviceName: hotels
          servicePort: 80
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: flights-ingress
spec:
  rules:
  - host: bookflights.com
    http:
      paths:
      - path: /
        backend:
          serviceName: flights
          servicePort: 80
```

Lưu trữ ứng dụng trên các miền phụ cụ thể của tên miền toàn cụm là cách tiếp cận phổ biến mà chúng tôi gặp trong Kubernetes.  Trong trường hợp này, bạn chỉ định một tên miền cho nền tảng và mỗi ứng dụng sẽ có một tên miền phụ. Tiếp tục chủ đề du lịch trong ví dụ trước, một ví dụ về định tuyến dựa trên tên miền phụ cho ứng dụng đặt vé du lịch có thể có `hotels.cluster1.useast.example.com` và `flights.cluster1.useast.example.com`.  Định tuyến dựa trên tên miền phụ là một trong những chiến lược tốt nhất bạn có thể sử dụng.  Nó cũng cho phép các trường hợp sử dụng thú vị khác, chẳng hạn như lưu trữ đối tượng thuê của ứng dụng phần mềm dưới dạng dịch vụ (SaaS) trên các đối tượng thuê cụ thể.

tên miền (`tenantA.example.com` và `tenantB.example.com` chẳng hạn). Chúng ta sẽ thảo luận thêm về cách triển khai định tuyến dựa trên tên miền phụ trong phần sau.

## Xung đột cấu hình và cách tránh chúng

API Ingress dễ xảy ra xung đột cấu hình trong các cụm nhiều nhóm hoặc nhiều bên thuê. Ví dụ chính là các nhóm khác nhau cố gắng sử dụng cùng một tên miền để hiển thị ứng dụng của họ.  Hãy xem xét tình huống trong đó nhóm ứng dụng tạo tài nguyên Ingress với máy chủ được đặt thành `app.bearcanoe.com`.  Điều gì xảy ra khi một nhóm khác tạo Ingress trên cùng một máy chủ? API Ingress không chỉ định cách xử lý tình huống này. Thay vào đó, bộ điều khiển Ingress quyết định phải làm gì. Một số bộ điều khiển hợp nhất cấu hình khi có thể, trong khi những bộ điều khiển khác từ chối tài nguyên Ingress mới và ghi thông báo lỗi.  Trong mọi trường hợp, các tài nguyên Ingress chồng chéo có thể dẫn đến hành vi đáng ngạc nhiên và thậm chí là ngừng hoạt động!

Thông thường, chúng tôi giải quyết vấn đề này theo một trong hai cách.  Đầu tiên là sử dụng bộ điều khiển tiếp nhận để xác thực tài nguyên Ingress đến và đảm bảo tên máy chủ là duy nhất trên cụm. Chúng tôi đã xây dựng nhiều bộ điều khiển tiếp nhận này theo thời gian khi làm việc tại hiện trường. Ngày nay, chúng tôi sử dụng Tác nhân chính sách mở (OPA) để giải quyết mối lo ngại này. Cộng đồng OPA thậm chí còn duy trì chính sách cho trường hợp sử dụng này. Bộ điều khiển Contour Ingress tiếp cận vấn đề này bằng một giải pháp khác.  Tài nguyên tùy chỉnh HTTPProxy xử lý trường hợp sử dụng này bằng *root* tài nguyên HTTPProxy và *bao gồm*. Tóm lại, HTTPProxy gốc chỉ định máy chủ và sau đó *bao* *gồm* các tài nguyên HTTPProxy khác được lưu trữ trong miền đó. Ý tưởng là người vận hành quản lý tài nguyên HTTPProxy gốc và gán chúng cho các nhóm cụ thể.  Ví dụ: người vận hành sẽ tạo HTTPProxy gốc với máy chủ `app1.bearca` `noe.com` và *bao* *gồm* tất cả tài nguyên HTTPProxy trong Không gian tên `app1`. Xem tài liệu của Contour để biết thêm chi tiết.

API Ingress hỗ trợ các tính năng ngoài định tuyến dựa trên máy chủ. Thông qua quá trình phát triển của dự án Kubernetes, bộ điều khiển Ingress đã mở rộng API Ingress. Thật không may, những tiện ích mở rộng này được tạo bằng cách sử dụng chú thích thay vì phát triển tài nguyên Ingress. Vấn đề với việc sử dụng chú thích là chúng không có lược đồ. Điều này có thể dẫn đến trải nghiệm người dùng kém vì máy chủ API không có cách nào phát hiện được cấu hình sai.  Để giải quyết vấn đề này, một số bộ điều khiển Ingress cung cấp Định nghĩa tài nguyên tùy chỉnh (CRD).  Các tài nguyên này có các API được xác định rõ ràng cung cấp các tính năng không có sẵn thông qua Ingress.  Ví dụ: đường viền cung cấp tài nguyên tùy chỉnh `HTTPProxy`. Mặc dù việc tận dụng các CRD này cho phép bạn truy cập vào nhiều tính năng hơn nhưng bạn sẽ từ bỏ khả năng hoán đổi bộ điều khiển Ingress nếu cần. Nói cách khác, bạn “khóa” mình vào một bộ điều khiển cụ thể.

### Bộ điều khiển xâm nhập và cách chúng hoạt động

Nếu bạn có thể nhớ lại lần đầu tiên chơi với Kubernetes, có lẽ bạn đã gặp phải một tình huống khó hiểu với Ingress. Bạn đã tải xuống một loạt tệp YAML mẫu bao gồm Triển khai và Nhập rồi áp dụng chúng cho cụm của mình. Bạn nhận thấy rằng Pod hoạt động tốt nhưng bạn không thể với tới nó. Tài nguyên Ingress về cơ bản không làm gì cả. Có lẽ bạn đang thắc mắc, Chuyện gì đang xảy ra ở đây vậy?

Ingress là một trong những API trong Kubernetes được giao cho người xây dựng nền tảng triển khai.  Nói cách khác, Kubernetes hiển thị giao diện Ingress và mong đợi một thành phần khác sẽ cung cấp việc triển khai.  Thành phần này thường được gọi là *Ingress* *bộ điều khiển*.

Bộ điều khiển Ingress là một thành phần nền tảng chạy trong cụm. Bộ điều khiển chịu trách nhiệm xem API Ingress và hoạt động theo cấu hình được xác định trong tài nguyên Ingress.  Trong hầu hết các triển khai, bộ điều khiển Ingress được ghép nối với proxy ngược, chẳng hạn như NGINX hoặc Envoy. Kiến trúc hai thành phần này có thể so sánh với các hệ thống mạng được xác định bằng phần mềm khác, trong đó bộ điều khiển là  *mặt phẳng điều khiển* của bộ điều khiển Ingress, trong khi proxy là thành phần  *mặt phẳng dữ liệu*.  Hình 6-10 hiển thị mặt phẳng điều khiển và mặt phẳng dữ liệu của bộ điều khiển Ingress.

![Hình](/img/p178-47.jpg)

*Hình 6-10. Bộ điều khiển Ingress theo dõi các tài nguyên khác nhau trong máy chủ* *API và định cấu hình proxy tương ứng. Proxy xử lý lưu lượng truy cập đến và* *chuyển tiếp nó tới Pod, theo cấu hình Ingress.*

Mặt phẳng điều khiển của bộ điều khiển Ingress kết nối với API Kubernetes và theo dõi nhiều loại tài nguyên, chẳng hạn như Ingress, Services, Endpoints, v.v.

Bất cứ khi nào các tài nguyên này thay đổi, bộ điều khiển sẽ nhận được thông báo theo dõi và định cấu hình mặt phẳng dữ liệu để hoạt động theo trạng thái mong muốn được khai báo trong API Kubernetes.

Mặt phẳng dữ liệu xử lý việc định tuyến và cân bằng tải lưu lượng mạng.  Như đã đề cập trước đó, mặt phẳng dữ liệu thường được triển khai bằng proxy có sẵn.

Vì API Ingress được xây dựng dựa trên tính trừu tượng của Dịch vụ nên bộ điều khiển Ingress có thể lựa chọn giữa việc chuyển tiếp lưu lượng truy cập thông qua Dịch vụ hoặc gửi trực tiếp đến Pod. Hầu hết các bộ điều khiển Ingress đều chọn cái sau. Họ không sử dụng tài nguyên Dịch vụ, ngoài việc xác thực rằng Dịch vụ được tham chiếu trong tài nguyên Ingress tồn tại. Khi nói đến định tuyến, hầu hết các bộ điều khiển đều chuyển tiếp lưu lượng truy cập đến các địa chỉ IP Pod được liệt kê trong đối tượng Điểm cuối tương ứng. Định tuyến lưu lượng truy cập trực tiếp đến Pod bỏ qua lớp Dịch vụ, giúp giảm độ trễ và thêm các chiến lược cân bằng tải khác nhau.

**Mô hình lưu lượng truy cập vào** Một khía cạnh tuyệt vời của Ingress là mỗi ứng dụng có thể định cấu hình định tuyến theo nhu cầu của nó. Thông thường, mỗi ứng dụng có các yêu cầu khác nhau khi xử lý lưu lượng truy cập đến.  Một số có thể yêu cầu chấm dứt TLS ở rìa.  Một số có thể muốn tự xử lý TLS, trong khi những người khác có thể không hỗ trợ TLS (hy vọng trường hợp này không xảy ra).

Trong phần này, chúng ta sẽ khám phá các mẫu lưu lượng truy cập vào phổ biến mà chúng ta đã gặp. Điều này sẽ cung cấp cho bạn ý tưởng về những gì Ingress có thể cung cấp cho các nhà phát triển của bạn và cách Ingress có thể phù hợp với việc cung cấp nền tảng của bạn.

**Ủy quyền HTTP** Proxy HTTP là cốt lõi của Ingress.  Mẫu này liên quan đến việc hiển thị một hoặc nhiều dịch vụ dựa trên HTTP và định tuyến lưu lượng truy cập theo thuộc tính của yêu cầu HTTP.  Chúng ta đã thảo luận về việc định tuyến dựa trên tiêu đề `Host`. Các thuộc tính khác có thể ảnh hưởng đến quyết định định tuyến bao gồm đường dẫn URL, phương thức yêu cầu, tiêu đề yêu cầu, v.v., tùy thuộc vào bộ điều khiển Ingress. Tài nguyên Ingress sau đây hiển thị Dịch vụ `app1` tại `app1.example.com`.  Bất kỳ yêu cầu nào đến có tiêu đề HTTP `Host` phù hợp sẽ được gửi đến Pod `app1`.

```
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app1
spec:
  rules:
  - host: app1.example.com
    http:
      paths:
      - path: /
```

```
        backend:
          serviceName: app1
          servicePort: 80
```

Sau khi được áp dụng, cấu hình trước đó sẽ tạo ra luồng mặt phẳng dữ liệu được mô tả trong Hình 6-11.

![Hình](/img/p180-48.jpg)

*Hình 6-11. Đường dẫn của yêu cầu HTTP từ máy khách đến Pod mục tiêu* *thông qua bộ điều khiển Ingress.*

**Ủy quyền HTTP bằng TLS** Việc hỗ trợ mã hóa TLS là điều quan trọng đối với bộ điều khiển Ingress. Mẫu lưu lượng truy cập vào này giống như ủy quyền HTTP từ góc độ định tuyến.  Tuy nhiên, máy khách giao tiếp với bộ điều khiển Ingress qua kết nối TLS an toàn thay vì HTTP văn bản thuần túy.

Ví dụ sau đây hiển thị tài nguyên Ingress hiển thị `app1` với TLS.  Bộ điều khiển nhận chứng chỉ phục vụ TLS và khóa từ Bí mật Kubernetes được tham chiếu.

```
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app1
spec:
  tls:
  - hosts:
      - app1.example.com
    secretName: app1-tls-cert
  rules:
  - host: app1.example.com
    http:
      paths:
      - path: /
        backend:
          serviceName: app1
          servicePort: 443
```

Bộ điều khiển Ingress hỗ trợ các cấu hình khác nhau khi kết nối giữa bộ điều khiển Ingress và dịch vụ phụ trợ. Kết nối giữa máy khách bên ngoài và bộ điều khiển được bảo mật (TLS), trong khi kết nối giữa bộ điều khiển Ingress và ứng dụng phụ trợ thì không cần thiết. Cho dù kết nối giữa bộ điều khiển và chương trình phụ trợ có an toàn hay không tùy thuộc vào việc ứng dụng có lắng nghe kết nối TLS hay không. Theo mặc định, hầu hết các bộ điều khiển Ingress đều chấm dứt TLS và chuyển tiếp yêu cầu qua kết nối không được mã hóa, như được mô tả trong Hình 6-12.

![Hình](/img/p181-49.jpg)

*Hình 6-12. Bộ điều khiển xâm nhập xử lý yêu cầu HTTPS bằng cách chấm dứt TLS* *và chuyển tiếp yêu cầu đến Pod phụ trợ qua kết nối không được mã hóa.*

Trong trường hợp cần có kết nối an toàn đến phần phụ trợ, bộ điều khiển Ingress sẽ chấm dứt kết nối TLS ở biên và thiết lập kết nối TLS mới với phần phụ trợ (minh họa trong Hình 6-13). Việc thiết lập lại kết nối TLS đôi khi không phù hợp với một số ứng dụng nhất định, chẳng hạn như những ứng dụng cần thực hiện bắt tay TLS với khách hàng của họ. Trong những tình huống này, việc chuyển tiếp TLS, mà chúng ta sẽ thảo luận thêm sau, là một giải pháp thay thế khả thi.

![Hình](/img/p181-50.jpg)

*Hình 6-13. Bộ điều khiển xâm nhập chấm dứt TLS và thiết lập kết nối TLS mới với* *Pod phụ trợ khi xử lý các yêu cầu HTTPS.*

### Ủy quyền lớp 3/4

Mặc dù trọng tâm chính của API Ingress là ủy quyền lớp 7 (lưu lượng HTTP), một số bộ điều khiển Ingress có thể ủy quyền lưu lượng ở lớp 3/4 (lưu lượng TCP/UDP). Điều này có thể hữu ích nếu bạn cần hiển thị các ứng dụng không hỗ trợ HTTP.  Khi đánh giá bộ điều khiển Ingress, bạn phải ghi nhớ điều này vì khả năng hỗ trợ ủy quyền lớp 3/4 sẽ khác nhau giữa các bộ điều khiển.

Thách thức chính với việc ủy quyền các dịch vụ TCP hoặc UDP là bộ điều khiển Ingress lắng nghe trên một số cổng hạn chế, thường là 80 và 443. Như bạn có thể tưởng tượng, việc hiển thị các dịch vụ TCP hoặc UDP khác nhau trên cùng một cổng là không thể nếu không có chiến lược phân biệt lưu lượng. Bộ điều khiển xâm nhập giải quyết vấn đề này theo nhiều cách khác nhau. Một số, chẳng hạn như Contour, chỉ hỗ trợ ủy quyền cho các kết nối TCP được mã hóa TLS sử dụng tiện ích mở rộng TLS Chỉ định tên máy chủ (SNI). Lý do cho điều này là Contour cần biết luồng giao thông đang hướng tới đâu. Và khi sử dụng SNI, tên miền mục tiêu có sẵn (không được mã hóa) trong thông báo ClientHello của quá trình bắt tay TLS. Vì TLS và SNI phụ thuộc vào TCP nên Contour không hỗ trợ ủy quyền UDP.

Sau đây là Tài nguyên tùy chỉnh HTTPProxy mẫu được Con-tour hỗ trợ.  Proxy lớp 3/4 là một trong những trường hợp mà Tài nguyên tùy chỉnh cung cấp trải nghiệm tốt hơn API Ingress:

```
apiVersion: projectcontour.io/v1
kind: HTTPProxy
metadata:
  name: tcp-proxy
spec:
  virtualhost:
    fqdn: tcp.bearcanoe.com
    tls:
      secretName: secret
  tcpproxy:
    services:
    - name: tcp-app
      port: 8080
```

Với cấu hình trước đó, Contour đọc tên máy chủ trong tiện ích mở rộng SNI và ủy quyền lưu lượng truy cập đến dịch vụ TCP phụ trợ.  Hình 6-14 minh họa khả năng này.

![Hình](/img/p182-51.jpg)

*Hình 6-14. Bộ điều khiển Ingress kiểm tra tiêu đề SNI để xác định phần phụ trợ,* *chấm dứt kết nối TLS và chuyển tiếp lưu lượng TCP đến Pod.*

Các bộ điều khiển Ingress khác hiển thị các tham số cấu hình mà bạn có thể sử dụng để yêu cầu proxy cơ bản liên kết các cổng bổ sung cho proxy lớp 3/4. Sau đó, bạn ánh xạ các cổng bổ sung này tới các dịch vụ cụ thể đang chạy trong cụm. Đây là cách tiếp cận mà bộ điều khiển NGINX Ingress do cộng đồng thực hiện để ủy quyền lớp 3/4.

Trường hợp sử dụng phổ biến của proxy lớp 3/4 là truyền qua TLS.  Truyền qua TLS liên quan đến một ứng dụng hiển thị điểm cuối TLS và nhu cầu xử lý bắt tay TLS trực tiếp với máy khách. Như chúng ta đã thảo luận trong mẫu “Ủy quyền HTTP với TLS”, bộ điều khiển Ingress thường chấm dứt kết nối TLS phía máy khách. Việc chấm dứt TLS là cần thiết để bộ điều khiển Ingress có thể kiểm tra yêu cầu HTTP, nếu không yêu cầu này sẽ được mã hóa.  Tuy nhiên, với tính năng truyền qua TLS, bộ điều khiển Ingress không chấm dứt TLS mà thay vào đó ủy quyền kết nối an toàn tới Pod phụ trợ. Hình 6-15 mô tả quá trình truyền TLS.

![Hình](/img/p183-52.jpg)

*Hình 6-15. Khi bật tính năng truyền qua TLS, bộ điều khiển Ingress sẽ kiểm tra* *tiêu đề SNI để xác định phần phụ trợ và chuyển tiếp kết nối TLS tương ứng.*

### Chọn Bộ điều khiển xâm nhập

Có một số bộ điều khiển Ingress mà bạn có thể chọn. Theo kinh nghiệm của chúng tôi, bộ điều khiển NGINX Ingress là một trong những bộ điều khiển được sử dụng phổ biến nhất. Tuy nhiên, điều đó không có nghĩa là nó tốt nhất cho nền tảng ứng dụng của bạn. Các lựa chọn khác bao gồm Contour, HAP-roxy, Traefik, v.v. Để phù hợp với chủ đề của cuốn sách này, mục tiêu của chúng tôi không phải là bảo bạn nên sử dụng cái nào. Thay vào đó, chúng tôi mong muốn trang bị cho bạn thông tin bạn cần để đưa ra quyết định này. Chúng tôi cũng sẽ nêu bật những sự đánh đổi đáng kể nếu có.

Lùi lại một chút, mục tiêu chính của bộ điều khiển Ingress là xử lý lưu lượng ứng dụng. Do đó, việc coi các ứng dụng là yếu tố chính khi chọn bộ điều khiển Ingress là điều đương nhiên.  Cụ thể, các tính năng và yêu cầu mà ứng dụng của bạn cần là gì? Sau đây là danh sách các tiêu chí mà bạn có thể sử dụng để đánh giá bộ điều khiển Ingress từ góc độ hỗ trợ ứng dụng:

- Các ứng dụng có hiển thị điểm cuối HTTPS không?  Họ có cần xử lý trực tiếp quá trình bắt tay TLS với khách hàng hay chấm dứt TLS ở biên có được không?
- Ứng dụng sử dụng mật mã SSL nào?
- Các ứng dụng có cần phiên có ái lực phiên hoặc phiên cố định không?
- Các ứng dụng có cần khả năng định tuyến yêu cầu nâng cao, chẳng hạn như định tuyến dựa trên tiêu đề HTTP, định tuyến dựa trên cookie, định tuyến dựa trên phương thức HTTP và các khả năng khác không?
- Các ứng dụng có yêu cầu thuật toán cân bằng tải khác nhau không, chẳng hạn như luân chuyển vòng, yêu cầu có trọng số tối thiểu hoặc ngẫu nhiên?
- Các ứng dụng có cần hỗ trợ Chia sẻ tài nguyên giữa các nguồn gốc (CORS) không?
- Các ứng dụng có chuyển những lo ngại về xác thực sang hệ thống bên ngoài không?  Một số bộ điều khiển Ingress cung cấp các tính năng xác thực mà bạn có thể tận dụng để cung cấp cơ chế xác thực chung trên các ứng dụng.
- Có ứng dụng nào cần hiển thị điểm cuối TCP hoặc UDP không?
- Ứng dụng có cần khả năng giới hạn tỷ lệ lưu lượng truy cập đến không?

Ngoài các yêu cầu ứng dụng, một yếu tố quan trọng khác cần cân nhắc là trải nghiệm của tổ chức bạn với công nghệ mặt phẳng dữ liệu. Nếu bạn đã quen thuộc với một proxy cụ thể thì tốt nhất bạn nên bắt đầu từ đó.  Bạn sẽ hiểu rõ về cách thức hoạt động của nó và quan trọng hơn là bạn sẽ biết những hạn chế của nó cũng như cách khắc phục sự cố.

Khả năng hỗ trợ là một yếu tố quan trọng khác cần xem xét. Ingress là một thành phần thiết yếu trong nền tảng của bạn. Nó tồn tại ngay giữa khách hàng của bạn và các dịch vụ mà họ đang cố gắng tiếp cận. Khi xảy ra sự cố với bộ điều khiển Ingress, bạn muốn có quyền truy cập vào sự hỗ trợ mà bạn cần khi gặp sự cố ngừng hoạt động. Cuối cùng, hãy nhớ rằng bạn có thể chạy nhiều bộ điều khiển Ingress trong nền tảng của mình bằng cách sử dụng các lớp Ingress.  Làm như vậy sẽ làm tăng độ phức tạp và khả năng quản lý nền tảng của bạn, nhưng điều này là cần thiết trong một số trường hợp. Mức độ áp dụng nền tảng của bạn càng cao và khối lượng công việc sản xuất bạn đang chạy càng nhiều thì họ càng yêu cầu nhiều tính năng hơn từ cấp Ingress của bạn. Hoàn toàn có khả năng bạn sẽ gặp phải một loạt yêu cầu không thể đáp ứng được chỉ bằng một bộ điều khiển Ingress duy nhất.

### Cân nhắc việc triển khai bộ điều khiển Ingress

Bất kể bộ điều khiển Ingress là gì, đều có một số điều cần cân nhắc mà bạn nên lưu ý khi triển khai và vận hành tầng Ingress.  Một số cân nhắc này cũng có thể có tác động đến các ứng dụng chạy trên nền tảng.

**Các nút Ingress chuyên dụng** Dành (hoặc đặt trước) một tập hợp các nút để chạy bộ điều khiển Ingress và do đó đóng vai trò là “cạnh” của cụm là một mô hình mà chúng tôi nhận thấy rất thành công.  Hình 6-16 minh họa mô hình triển khai này.  Lúc đầu, có vẻ lãng phí khi sử dụng các nút xâm nhập chuyên dụng. Tuy nhiên, triết lý của chúng tôi là, nếu bạn có đủ khả năng để chạy hệ thống kiểm soát chuyên dụng các nút mặt phẳng, bạn có thể đủ khả năng để dành các nút cho lớp nằm trong đường dẫn quan trọng cho tất cả khối lượng công việc trên cụm.  Sử dụng nhóm nút chuyên dụng cho Ingress mang lại lợi ích đáng kể.

![Hình](/img/p185-53.jpg)

*Hình 6-16. Các nút xâm nhập chuyên dụng được dành riêng cho bộ điều khiển* *Ingress. Các nút xâm nhập đóng vai trò là “cạnh” của cụm hoặc tầng Ingress.*

Lợi ích chính là cô lập tài nguyên.  Mặc dù Kubernetes có hỗ trợ định cấu hình các yêu cầu và giới hạn tài nguyên, nhưng chúng tôi nhận thấy rằng các nhóm nền tảng có thể gặp khó khăn trong việc đạt được các tham số đó. Điều này đặc biệt đúng khi nhóm nền tảng mới bắt đầu hành trình Kubernetes và không biết về các chi tiết triển khai làm nền tảng cho việc quản lý tài nguyên (ví dụ: Bộ lập lịch hoàn toàn công bằng, cgroups).  Hơn nữa, tại thời điểm viết bài, Kubernetes không hỗ trợ cách ly tài nguyên cho I/O mạng hoặc bộ mô tả tệp, khiến việc đảm bảo chia sẻ công bằng các tài nguyên này trở nên khó khăn.

Một lý do khác để chạy bộ điều khiển Ingress trên các nút chuyên dụng là tính tuân thủ. Chúng tôi nhận thấy rằng một số lượng lớn các tổ chức đã thiết lập sẵn các quy tắc tường lửa và các biện pháp bảo mật khác có thể không tương thích với bộ điều khiển Ingress. Các nút xâm nhập chuyên dụng rất hữu ích trong các môi trường này vì thường dễ dàng có ngoại lệ hơn cho một tập hợp con các nút cụm thay vì tất cả chúng. Cuối cùng, việc giới hạn số lượng nút chạy bộ điều khiển Ingress có thể hữu ích trong quá trình cài đặt cơ bản hoặc tại chỗ. Trong các triển khai như vậy, tầng Ingress được đặt trước một bộ cân bằng tải phần cứng.  Trong hầu hết các trường hợp, đây là những bộ cân bằng tải truyền thống thiếu API và phải được định cấu hình tĩnh để định tuyến lưu lượng truy cập đến một nhóm phụ trợ cụ thể. Việc có một số lượng nhỏ các nút đầu vào giúp dễ dàng cấu hình và quản lý các bộ cân bằng tải bên ngoài này.

Nhìn chung, việc dành riêng các nút cho Ingress có thể giúp cải thiện hiệu suất, tuân thủ và quản lý các bộ cân bằng tải bên ngoài. Cách tiếp cận tốt nhất để triển khai các nút xâm nhập chuyên dụng là gắn nhãn và làm mờ các nút xâm nhập. Sau đó, triển khai bộ điều khiển Ingress dưới dạng DaemonSet (1) chịu được vết bẩn và (2) có bộ chọn nút nhắm vào các nút xâm nhập.  Với cách tiếp cận này, các lỗi của nút ingress phải được tính đến, vì bộ điều khiển Ingress sẽ không chạy trên các nút không phải là các nút dành riêng cho Ingress. Trong trường hợp lý tưởng, các nút bị lỗi sẽ tự động được thay thế bằng các nút mới có thể tiếp tục xử lý lưu lượng truy cập Ingress.

### Liên kết với mạng máy chủ

Để tối ưu hóa đường dẫn lưu lượng truy cập vào, bạn có thể liên kết bộ điều khiển Ingress của mình với mạng của máy chủ cơ bản.  Bằng cách đó, các yêu cầu gửi đến sẽ bỏ qua kết cấu Dịch vụ Kubernetes và đến trực tiếp bộ điều khiển Ingress. Khi bật mạng máy chủ, hãy đảm bảo rằng chính sách DNS của bộ điều khiển Ingress được đặt thành `ClusterFirstWithHost` `Net`. Đoạn mã sau hiển thị cài đặt chính sách DNS và mạng máy chủ trong mẫu Pod:

```
spec:
  containers:
  - image: nginx
    name: nginx
  dnsPolicy: ClusterFirstWithHostNet
  hostNetwork: true
```

Mặc dù việc chạy bộ điều khiển Ingress trực tiếp trên mạng máy chủ có thể tăng hiệu suất nhưng bạn phải nhớ rằng làm như vậy sẽ loại bỏ ranh giới không gian tên mạng giữa bộ điều khiển Ingress và nút.  Nói cách khác, bộ điều khiển Ingress có toàn quyền truy cập vào tất cả các giao diện mạng và dịch vụ mạng có sẵn trên máy chủ. Điều này có ý nghĩa đối với mô hình mối đe dọa của bộ điều khiển Ingress.  Cụ thể, nó hạ thấp rào cản đối với kẻ thù thực hiện chuyển động ngang trong trường hợp có lỗ hổng proxy mặt phẳng dữ liệu. Ngoài ra, việc gắn vào mạng máy chủ là một hoạt động đặc quyền. Do đó, bộ điều khiển Ingress cần có các đặc quyền hoặc ngoại lệ nâng cao để chạy dưới dạng khối lượng công việc đặc quyền.

Ngay cả khi đó, chúng tôi nhận thấy rằng việc liên kết với mạng máy chủ vẫn đáng để đánh đổi và thường là cách tốt nhất để lộ bộ điều khiển Ingress của nền tảng.  Lưu lượng truy cập vào trực tiếp đến cổng của bộ điều khiển, thay vì đi qua ngăn xếp Dịch vụ (có thể ở mức dưới mức tối ưu, như đã thảo luận trong “Dịch vụ Kubernetes” trên trang 128).

**Bộ điều khiển xâm nhập và chính sách lưu lượng truy cập bên ngoài** Trừ khi được định cấu hình đúng cách, việc sử dụng Dịch vụ Kubernetes để hiển thị bộ điều khiển Ingress sẽ ảnh hưởng đến hiệu suất của mặt phẳng dữ liệu Ingress.

Nếu bạn nhớ lại phần “Dịch vụ Kubernetes” ở trang 128, chính sách lưu lượng truy cập bên ngoài của Dịch vụ sẽ xác định cách xử lý lưu lượng truy cập đến từ bên ngoài cụm.  Nếu bạn đang sử dụng Dịch vụ NodePort hoặc LoadBalancer để hiển thị bộ điều khiển Ingress, hãy đảm bảo rằng bạn đặt chính sách lưu lượng truy cập bên ngoài thành `Local`. Việc sử dụng chính sách `Local` sẽ tránh được các bước nhảy mạng không cần thiết vì lưu lượng truy cập bên ngoài sẽ đến bộ điều khiển Ingress cục bộ thay vì nhảy sang nút khác.  Hơn nữa, chính sách `Local` không sử dụng SNAT, nghĩa là địa chỉ IP của máy khách sẽ được hiển thị đối với các ứng dụng xử lý yêu cầu.

**Truyền tải bộ điều khiển Ingress trên các miền bị lỗi** Để đảm bảo tính sẵn sàng cao của nhóm bộ điều khiển Ingress của bạn, hãy sử dụng các quy tắc chống mối quan hệ Pod để phổ biến bộ điều khiển Ingress trên các miền lỗi khác nhau. **DNS and Its Role in Ingress** Như chúng ta đã thảo luận trong chương này, các ứng dụng chạy trên nền tảng chia sẻ mặt phẳng dữ liệu đầu vào và do đó chia sẻ điểm vào duy nhất đó vào mạng của nền tảng. Khi có yêu cầu, trách nhiệm chính của bộ điều khiển Ingress là phân biệt lưu lượng truy cập và định tuyến nó theo cấu hình Ingress.

Một trong những cách chính để xác định đích của yêu cầu là theo tên máy chủ đích (tiêu đề `Host` trong trường hợp HTTP hoặc SNI trong trường hợp TCP), biến DNS thành một trình phát thiết yếu trong quá trình triển khai Ingress của bạn. Chúng ta sẽ thảo luận về hai cách tiếp cận chính có sẵn khi nói đến DNS và Ingress.

**Bản ghi DNS ký tự đại diện** Một trong những mô hình thành công nhất mà chúng tôi liên tục sử dụng là gán tên miền cho môi trường và chia nhỏ nó bằng cách gán tên miền phụ cho các ứng dụng khác nhau. Đôi khi chúng tôi gọi đây là “định tuyến dựa trên tên miền phụ”. Việc triển khai mẫu này bao gồm việc tạo một bản ghi DNS ký tự đại diện (ví dụ: `*.bearcanoe.com`) phân giải thành tầng Ingress của cụm. Thông thường, đây là bộ cân bằng tải nằm phía trước bộ điều khiển Ingress.

Có một số lợi ích khi sử dụng bản ghi DNS ký tự đại diện cho bộ điều khiển Ingress của bạn:

- Ứng dụng có thể sử dụng bất kỳ đường dẫn nào dưới tên miền phụ của chúng, bao gồm cả đường dẫn gốc (`/`). Các nhà phát triển không phải tốn hàng giờ kỹ thuật để làm cho ứng dụng của họ hoạt động trên các đường dẫn phụ. Trong một số trường hợp, các ứng dụng dự kiến sẽ được lưu trữ ở đường dẫn gốc và không hoạt động theo cách khác.
- Việc triển khai DNS tương đối đơn giản.  Không cần tích hợp giữa Kubernetes và nhà cung cấp DNS của bạn.
- Bản ghi DNS ký tự đại diện duy nhất sẽ loại bỏ những lo ngại về việc truyền DNS có thể phát sinh khi sử dụng các tên miền khác nhau cho mỗi ứng dụng.

### Tích hợp Kubernetes và DNS

Một cách khác để sử dụng bản ghi DNS ký tự đại diện là tích hợp nền tảng của bạn với nhà cung cấp DNS.  Cộng đồng Kubernetes duy trì một bộ điều khiển cung cấp sự tích hợp này được gọi là external-dns.  Nếu bạn đang sử dụng nhà cung cấp DNS được hỗ trợ, hãy cân nhắc sử dụng bộ điều khiển này để tự động hóa việc tạo tên miền. Như bạn có thể mong đợi từ bộ điều khiển Kubernetes, các dns bên ngoài liên tục điều chỉnh các bản ghi DNS trong nhà cung cấp DNS ngược dòng của bạn và cấu hình được xác định trong tài nguyên Ingress. Nói cách khác, external-dns tạo, cập nhật và xóa các bản ghi DNS theo những thay đổi xảy ra trong API Ingress. Bên ngoài-dns cần hai phần thông tin để định cấu hình bản ghi DNS, cả hai đều là một phần của tài nguyên Ingress: tên máy chủ mong muốn, nằm trong đặc tả Ingress và địa chỉ IP đích, có sẵn trong trường trạng thái của tài nguyên Ingress.

Việc tích hợp nền tảng với nhà cung cấp DNS của bạn có thể hữu ích nếu bạn cần hỗ trợ nhiều tên miền.  Bộ điều khiển đảm nhiệm việc tự động tạo các bản ghi DNS khi cần thiết. Tuy nhiên, điều quan trọng là phải ghi nhớ những sự đánh đổi sau:

- Bạn phải triển khai một thành phần bổ sung (external-dns) vào cụm của mình. Một tiện ích bổ sung bổ sung sẽ khiến quá trình triển khai của bạn trở nên phức tạp hơn vì bạn phải vận hành, bảo trì, giám sát, tạo phiên bản và nâng cấp thêm một thành phần nữa trong nền tảng của mình.
- Nếu external-dns không hỗ trợ nhà cung cấp DNS của bạn, bạn phải phát triển bộ điều khiển của riêng mình. Việc xây dựng và bảo trì bộ điều khiển đòi hỏi nỗ lực kỹ thuật có thể được dành cho những nỗ lực có giá trị cao hơn. Trong những tình huống này, tốt nhất chỉ cần triển khai bản ghi DNS ký tự đại diện.

## Xử lý chứng chỉ TLS

Bộ điều khiển xâm nhập cần có chứng chỉ và khóa riêng tương ứng của chúng để phục vụ các ứng dụng qua TLS. Tùy thuộc vào chiến lược Ingress của bạn, việc quản lý chứng chỉ có thể phức tạp.  Nếu cụm của bạn lưu trữ một tên miền duy nhất và triển khai định tuyến dựa trên tên miền phụ thì bạn có thể sử dụng một chứng chỉ TLS ký tự đại diện duy nhất.  Tuy nhiên, trong một số trường hợp, các cụm ứng dụng được lưu trữ trên nhiều miền khác nhau, khiến việc quản lý chứng chỉ một cách hiệu quả trở nên khó khăn.  Hơn nữa, nhóm bảo mật của bạn có thể không hài lòng với việc sử dụng chứng chỉ ký tự đại diện. Trong mọi trường hợp, cộng đồng Kubernetes đã tập hợp xung quanh một tiện ích bổ sung quản lý chứng chỉ giúp giảm bớt việc tạo và quản lý chứng chỉ. Tiện ích bổ sung này được gọi một cách thích hợp là trình quản lý chứng chỉ. Trình quản lý chứng chỉ là bộ điều khiển chạy trong cụm của bạn.  Nó cài đặt một bộ CRD cho phép quản lý khai báo Tổ chức phát hành chứng chỉ (CA) và Chứng chỉ thông qua API Kubernetes. Quan trọng hơn, nó hỗ trợ các tổ chức phát hành chứng chỉ khác nhau, bao gồm CA dựa trên ACME, HashiCorp Vault, Venafi, v.v. Nó cũng cung cấp một điểm mở rộng để triển khai các tổ chức phát hành tùy chỉnh khi cần thiết. Các tính năng tạo chứng chỉ của người quản lý chứng chỉ xoay quanh các tổ chức phát hành và chứng chỉ. Người quản lý chứng chỉ có hai nhà phát hành Tài nguyên tùy chỉnh. Tài nguyên Nhà phát hành đại diện cho CA ký chứng chỉ trong Không gian tên Kubernetes cụ thể. Nếu muốn cấp chứng chỉ trên tất cả các Không gian tên, bạn có thể sử dụng tài nguyên ClusterIssuer. Sau đây là định nghĩa ClusterIssuer mẫu sử dụng khóa riêng được lưu trữ trong Kubernetes Secret có tên `platform-ca-key-pair`:

```
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: prod-ca-issuer
spec:
  ca:
    secretName: platform-ca-key-pair
```

Điều tuyệt vời về trình quản lý chứng chỉ là nó tích hợp với API Ingress để tự động tạo chứng chỉ cho tài nguyên Ingress.  Ví dụ: với đối tượng Ingress sau, trình quản lý chứng chỉ sẽ tự động tạo cặp khóa chứng chỉ phù hợp với TLS:

```
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  annotations:
    cert-manager.io/cluster-issuer: prod-ca-issuer
  name: bearcanoe-com
spec:
  tls:
  - hosts:
    - bearcanoe.com
    secretName: bearcanoe-cert-key-pair
  rules:
  - host: bearcanoe.com
    http:
      paths:
      - path: /
        backend:
          serviceName: nginx
          servicePort: 80
```

Chú thích `cert-manager.io/cluster-issuer` yêu cầu người quản lý chứng chỉ sử dụng `prod-ca-issuer` để đúc chứng chỉ.

Trình quản lý chứng chỉ lưu trữ chứng chỉ và khóa riêng trong Bí mật Kubernetes có tên là `bearcanoe-cert-key-pair`.

Phía sau, trình quản lý chứng chỉ xử lý quy trình yêu cầu chứng chỉ, bao gồm tạo khóa riêng, tạo yêu cầu ký chứng chỉ (CSR) và gửi CSR cho CA.  Sau khi nhà phát hành tạo ra chứng chỉ, người quản lý chứng chỉ sẽ lưu nó vào chứng chỉ `bearcanoe-cert-key-pair`. Sau đó, bộ điều khiển Ingress có thể chọn nó và bắt đầu phân phát ứng dụng qua TLS. Hình 6-17 mô tả quá trình này chi tiết hơn.

![Hình](/img/p190-54.jpg)

*Hình 6-17. Người quản lý chứng chỉ theo dõi API Ingress và yêu cầu chứng chỉ từ* *Cơ quan cấp chứng chỉ khi tài nguyên Ingress có chú thích* `cert-manager.io/cluster-` `issuer`*.*

Như bạn có thể thấy, trình quản lý chứng chỉ đơn giản hóa việc quản lý chứng chỉ trên Kubernetes. Hầu hết các nền tảng mà chúng tôi gặp đều sử dụng trình quản lý chứng chỉ ở một số khả năng. Nếu bạn tận dụng trình quản lý chứng chỉ trong nền tảng của mình, hãy cân nhắc sử dụng hệ thống bên ngoài như Vault làm CA. Tích hợp trình quản lý chứng chỉ với hệ thống bên ngoài thay vì sử dụng CA được Kubernetes Secret hỗ trợ là một giải pháp mạnh mẽ và an toàn hơn.

## Lưới dịch vụ

Khi ngành tiếp tục áp dụng các container và microservice, các lưới dịch vụ đã trở nên phổ biến rộng rãi. Mặc dù thuật ngữ “lưới dịch vụ” còn tương đối mới nhưng các khái niệm mà nó bao gồm thì không. Lưới dịch vụ là sự tái hiện lại các ý tưởng đã có từ trước về định tuyến dịch vụ, cân bằng tải và đo từ xa.  Trước sự nổi lên của container và Kubernetes, các công ty internet siêu quy mô đã triển khai tiền thân của lưới dịch vụ khi họ gặp phải thách thức với các dịch vụ vi mô.  Ví dụ: Twitter đã tạo Finagle, một thư viện Scala có thể nhúng tất cả các dịch vụ vi mô của nó.  Nó xử lý việc cân bằng tải, ngắt mạch, thử lại tự động, đo từ xa, v.v. Netflix đã phát triển Hystrix, một thư viện tương tự dành cho các ứng dụng Java.

Container và Kubernetes đã thay đổi cục diện.  Lưới dịch vụ không còn là thư viện dành riêng cho ngôn ngữ như tiền thân của chúng. Ngày nay, các lưới dịch vụ chính là các hệ thống phân tán.  Chúng bao gồm một mặt phẳng điều khiển cấu hình một tập hợp các proxy triển khai mặt phẳng dữ liệu.  Định tuyến, cân bằng tải, đo từ xa và các khả năng khác được tích hợp vào proxy thay vì ứng dụng. Việc chuyển sang mô hình proxy đã cho phép nhiều ứng dụng hơn tận dụng được các tính năng này vì không cần thực hiện thay đổi mã để tham gia vào lưới.

Lưới dịch vụ cung cấp một loạt các tính năng có thể được phân loại thành ba trụ cột:

*Định tuyến và độ tin cậy* Các tính năng định tuyến và độ tin cậy của lưu lượng truy cập nâng cao như dịch chuyển lưu lượng, phản chiếu lưu lượng, thử lại và ngắt mạch.

*Bảo mật* Các tính năng kiểm soát danh tính và quyền truy cập cho phép liên lạc an toàn giữa các dịch vụ, bao gồm danh tính, quản lý chứng chỉ và TLS chung (mTLS).

*Khả năng quan sát* Tự động thu thập số liệu và dấu vết từ tất cả các tương tác xảy ra trong mạng.

Trong suốt phần còn lại của chương này, chúng ta sẽ thảo luận chi tiết hơn về lưới dịch vụ. Tuy nhiên, trước khi làm như vậy, hãy quay lại chủ đề trọng tâm của cuốn sách này và hỏi “Chúng ta có cần lưới dịch vụ không?” Lưới dịch vụ đã trở nên phổ biến khi một số tổ chức coi chúng như viên đạn vàng để triển khai các tính năng nói trên. Tuy nhiên, chúng tôi nhận thấy rằng các tổ chức nên xem xét cẩn thận tác động của việc áp dụng lưới dịch vụ.

### Khi nào (Không) sử dụng lưới dịch vụ

Lưới dịch vụ có thể mang lại giá trị to lớn cho nền tảng ứng dụng và các ứng dụng chạy trên đó. Nó cung cấp một bộ tính năng hấp dẫn mà các nhà phát triển của bạn sẽ đánh giá. Đồng thời, lưới dịch vụ mang đến rất nhiều vấn đề phức tạp mà bạn phải giải quyết.

Kubernetes là một hệ thống phân tán phức tạp.  Cho đến thời điểm này trong cuốn sách, chúng ta đã đề cập đến một số khối xây dựng mà bạn cần để tạo nền tảng ứng dụng trên Kubernetes và vẫn còn một loạt chương nữa. Thực tế là việc xây dựng một nền tảng ứng dụng dựa trên Kubernetes thành công đòi hỏi rất nhiều công sức. Hãy ghi nhớ điều này khi bạn đang xem xét một mạng lưới dịch vụ. Việc xử lý việc triển khai lưới dịch vụ khi bạn đang bắt đầu hành trình Kubernetes sẽ làm bạn chậm lại, nếu không muốn nói là đưa bạn đến con đường dẫn đến thất bại.

Chúng tôi đã tận mắt chứng kiến những trường hợp này khi làm việc tại hiện trường. Chúng tôi đã làm việc với các nhóm nền tảng, những người bị mù quáng bởi các tính năng sáng bóng của lưới dịch vụ.  Đúng là những tính năng đó sẽ làm cho nền tảng của họ hấp dẫn hơn đối với các nhà phát triển và do đó tăng khả năng áp dụng nền tảng.  Tuy nhiên, thời gian là quan trọng. Hãy đợi cho đến khi bạn có được kinh nghiệm vận hành trong sản xuất trước khi nghĩ đến lưới dịch vụ. Có lẽ điều quan trọng hơn là bạn phải hiểu được yêu cầu của mình hoặc những vấn đề bạn đang cố gắng giải quyết.  Đặt xe trước ngựa sẽ không chỉ làm tăng khả năng nền tảng của bạn bị lỗi mà còn dẫn đến lãng phí nỗ lực kỹ thuật. Một ví dụ phù hợp cho sai lầm này là một tổ chức lao vào lưới dịch vụ trong khi phát triển nền tảng dựa trên Kubernetes chưa được sản xuất. Họ nói: “Chúng tôi muốn có một mạng lưới dịch vụ vì chúng tôi cần mọi thứ mà nó cung cấp”.  Mười hai tháng sau, tính năng duy nhất họ sử dụng là khả năng Ingress của lưới. Không có TLS lẫn nhau, không có định tuyến phức tạp, không có dấu vết.  Chỉ cần xâm nhập.  Nỗ lực kỹ thuật để có được bộ điều khiển Ingress chuyên dụng sẵn sàng cho sản xuất ít hơn nhiều so với việc triển khai lưới đầy đủ tính năng.  Có điều gì đó cần nói về việc đưa một sản phẩm khả thi tối thiểu vào sản xuất và sau đó lặp lại để bổ sung các tính năng trong tương lai.

Sau khi đọc phần này, bạn có thể cảm thấy như chúng tôi nghĩ rằng không có chỗ cho lưới dịch vụ trong nền tảng ứng dụng. Hoàn toàn ngược lại. Lưới dịch vụ có thể giải quyết rất nhiều vấn đề nếu bạn có chúng và nó có thể mang lại rất nhiều giá trị nếu bạn tận dụng nó. Cuối cùng, chúng tôi nhận thấy rằng việc triển khai lưới dịch vụ thành công phụ thuộc vào việc sắp xếp thời gian hợp lý và thực hiện vì những lý do phù hợp. **Giao diện lưới dịch vụ (SMI)**

Kubernetes cung cấp giao diện cho nhiều thành phần có thể cắm được.  Các giao diện này bao gồm Giao diện thời gian chạy container (CRI), Giao diện mạng container (CNI) và các giao diện khác. Như chúng ta đã thấy trong suốt cuốn sách, những giao diện này là điều khiến Kubernetes trở thành một nền tảng có thể mở rộng.  Lưới dịch vụ chậm nhưng chắc chắn sẽ trở thành một thành phần quan trọng của nền tảng Kubernetes. Do đó, cộng đồng lưới dịch vụ đã hợp tác để xây dựng Giao diện lưới dịch vụ hay SMI.

Tương tự như các giao diện khác mà chúng ta đã thảo luận, SMI chỉ định sự tương tác giữa Kubernetes và lưới dịch vụ. Như đã nói, SMI khác với các giao diện Kubernetes khác ở chỗ nó không phải là một phần của dự án Kubernetes cốt lõi. Thay vào đó, dự án SMI tận dụng CRD để chỉ định giao diện. Dự án SMI cũng chứa các thư viện để triển khai giao diện, chẳng hạn như SMI SDK cho Go.

SMI bao gồm ba trụ cột mà chúng ta đã thảo luận ở phần trước bằng một bộ CRD. API phân chia lưu lượng truy cập liên quan đến việc định tuyến và phân chia lưu lượng truy cập trên một số dịch vụ. Nó cho phép phân chia lưu lượng truy cập dựa trên phần trăm, cho phép các kịch bản triển khai khác nhau như triển khai xanh lam và thử nghiệm A/B. Đoạn mã sau đây là ví dụ về TrafficSplit thực hiện triển khai canary dịch vụ web “chuyến bay”:

```
apiVersion: split.smi-spec.io/v1alpha3
kind: TrafficSplit
metadata:
  name: flights-canary
  namespace: bookings
spec:
  service: flights
  backends:
  - service: flights-v1
    weight: 70
  - service: flights-v2
    weight: 30
```

Dịch vụ cấp cao nhất mà khách hàng kết nối tới (tức là `flights.bookings.clus` `ter.svc.local`).

Các dịch vụ phụ trợ nhận lưu lượng truy cập. Phiên bản v1 nhận được 70% lưu lượng truy cập và phiên bản v2 nhận phần còn lại.

API Kiểm soát truy cập lưu lượng và Thông số lưu lượng hoạt động cùng nhau để triển khai các tính năng bảo mật như kiểm soát truy cập. API kiểm soát truy cập lưu lượng cung cấp CRD để kiểm soát các tương tác dịch vụ được phép trong lưới. Với các CRD này, nhà phát triển có thể chỉ định chính sách kiểm soát truy cập nhằm xác định dịch vụ nào có thể giao tiếp với nhau và trong những điều kiện nào (ví dụ: danh sách các phương thức HTTP được phép). API thông số lưu lượng truy cập cung cấp một cách để mô tả lưu lượng truy cập, bao gồm `HTTPRouteGroup` CRD cho lưu lượng HTTP và `TCPRoute` cho lưu lượng TCP.  Cùng với CRD kiểm soát truy cập lưu lượng, các chính sách này áp dụng ở cấp ứng dụng. Ví dụ: HTTPRouteGroup và TrafficTarget sau đây cho phép tất cả các yêu cầu từ dịch vụ đặt chỗ đến dịch vụ thanh toán. Tài nguyên HTTPRouteGroup mô tả lưu lượng, trong khi TrafficTarget chỉ định dịch vụ nguồn và đích:

```
apiVersion: specs.smi-spec.io/v1alpha3
kind: HTTPRouteGroup
```

```
metadata:
  name: payment-processing
  namespace: payments
spec:
  matches:
  - name: everything
    pathRegex: ".*"
    methods: ["*"]
---
apiVersion: access.smi-spec.io/v1alpha2
kind: TrafficTarget
metadata:
  name: allow-bookings
  namespace: payments
spec:
  destination:
    kind: ServiceAccount
    name: payments
    namespace: payments
    port: 8080
  rules:
  - kind: HTTPRouteGroup
    name: payment-processing
    matches:
    - everything
  sources:
  - kind: ServiceAccount
    name: flights
    namespace: bookings
```

Cho phép tất cả các yêu cầu trong HTTPRouteGroup này.

Dịch vụ đích.  Trong trường hợp này, các Pod sử dụng Tài khoản dịch vụ `payments` trong Không gian tên `payments`.

HTTPRouteGroups kiểm soát lưu lượng giữa dịch vụ nguồn và đích.

Dịch vụ nguồn. Trong trường hợp này, các Pod sử dụng Tài khoản dịch vụ `flights` trong Không gian tên `bookings`.

Cuối cùng, API số liệu lưu lượng truy cập cung cấp chức năng đo từ xa của lưới dịch vụ. API này hơi khác so với các API còn lại ở chỗ nó xác định đầu ra thay vì cơ chế cung cấp đầu vào. API số liệu lưu lượng truy cập xác định tiêu chuẩn để hiển thị số liệu dịch vụ.  Các hệ thống cần những số liệu này, chẳng hạn như hệ thống giám sát, bộ chia tỷ lệ tự động, bảng thông tin và các số liệu khác, có thể sử dụng chúng theo cách chuẩn hóa. Đoạn mã sau đây hiển thị một tài nguyên TrafficMetrics mẫu hiển thị các số liệu về lưu lượng truy cập giữa hai Nhóm:

```
apiVersion: metrics.smi-spec.io/v1alpha1
kind: TrafficMetrics
resource:
  name: flights-19sk18sj11-a9od2
  namespace: bookings
  kind: Pod
edge:
  direction: to
  side: client
  resource:
    name: payments-ks8xoa999x-xkop0
    namespace: payments
    kind: Pod
timestamp: 2020-08-09T01:07:23Z
window: 30s
metrics:
- name: p99_response_latency
  unit: seconds
  value: 13m
- name: p90_response_latency
  unit: seconds
  value: 7m
- name: p50_response_latency
  unit: seconds
  value: 3m
- name: success_count
  value: 100
- name: failure_count
  value: 0
```

SMI là một trong những giao diện mới nhất trong cộng đồng Kubernetes.  Mặc dù vẫn đang được phát triển và lặp lại, nhưng nó đã vẽ nên bức tranh về nơi mà chúng ta đang hướng tới với tư cách là một cộng đồng. Giống như các giao diện khác trong Kubernetes, SMI cho phép người xây dựng nền tảng cung cấp lưới dịch vụ bằng cách sử dụng API di động và API không phụ thuộc vào nhà cung cấp, tăng thêm giá trị, tính linh hoạt và sức mạnh của Kubernetes.

### Proxy mặt phẳng dữ liệu

Mặt phẳng dữ liệu của lưới dịch vụ là tập hợp các proxy kết nối các dịch vụ với nhau. Proxy Envoy là một trong những proxy dịch vụ phổ biến nhất trong hệ sinh thái gốc đám mây.  Được phát triển ban đầu tại Lyft, nó đã nhanh chóng trở thành một khối xây dựng phổ biến trong các hệ thống gốc trên nền tảng đám mây kể từ khi nó được mở nguồn vào cuối năm 2016. Envoy được sử dụng trong bộ điều khiển Ingress (Contour), cổng API (Ambassador, Gloo) và, bạn đoán ra, các lưới dịch vụ (Istio, OSM).

Một trong những lý do tại sao Envoy là một khối xây dựng tốt như vậy là do nó hỗ trợ cấu hình động qua API gRPC/REST.  Các proxy nguồn mở có trước Envoy không được thiết kế cho các môi trường năng động như Kubernetes.  Họ đã sử dụng các tệp cấu hình tĩnh và yêu cầu khởi động lại để các thay đổi cấu hình có hiệu lực.

Mặt khác, Envoy cung cấp các API xDS (\* dịch vụ khám phá) cho cấu hình động (được mô tả trong Hình 6-18). Nó cũng hỗ trợ khởi động lại nóng, cho phép Envoy khởi động lại mà không làm mất bất kỳ kết nối đang hoạt động nào.

![Hình](/img/p196-55.jpg)

*Hình 6-18. Envoy hỗ trợ cấu hình động thông qua API XDS. Envoy kết nối với máy* *chủ cấu hình và yêu cầu cấu hình của nó bằng LDS, RDS, EDS, CDS và các API xDS* *khác.*

XDS của Envoy là một tập hợp các API bao gồm Dịch vụ khám phá người nghe (LDS), Dịch vụ khám phá cụm (CDS), Dịch vụ khám phá điểm cuối (EDS), Dịch vụ khám phá tuyến đường (RDS), v.v. Envoy *máy chủ cấu hình* triển khai các API này và hoạt động như nguồn cấu hình động cho Envoy. Trong quá trình khởi động, Envoy liên hệ với máy chủ cấu hình (thường qua gRPC) và đăng ký các thay đổi cấu hình. Khi mọi thứ thay đổi trong môi trường, luồng máy chủ cấu hình sẽ thay đổi thành Envoy.  Hãy xem xét các API xDS chi tiết hơn.

API LDS định cấu hình  *Trình nghe* của Envoy.  Người nghe là điểm vào proxy. Envoy có thể mở nhiều Listener mà client có thể kết nối tới. Một ví dụ điển hình là lắng nghe lưu lượng HTTP và HTTPS trên cổng 80 và 443.

Mỗi Listener có một tập hợp các chuỗi bộ lọc xác định cách xử lý lưu lượng truy cập đến. Bộ lọc trình quản lý kết nối HTTP tận dụng API RDS để lấy cấu hình định tuyến.  Cấu hình định tuyến cho Envoy biết cách định tuyến các yêu cầu HTTP đến. Nó cung cấp thông tin chi tiết về máy chủ ảo và yêu cầu khớp (dựa trên đường dẫn, dựa trên tiêu đề và các yêu cầu khác).

Mỗi tuyến trong cấu hình định tuyến đều tham chiếu đến một *Cụm*. Cụm là tập hợp các *Điểm cuối* thuộc cùng một dịch vụ. Envoy phát hiện Cụm và Điểm cuối bằng cách sử dụng API CDS và EDS tương ứng.  Điều thú vị là API EDS không có đối tượng Điểm cuối. Thay vào đó, Điểm cuối được gán cho các cụm bằng cách sử dụng các đối tượng *ClusterLoadAssignment*.

Trong khi tìm hiểu chi tiết về các API xDS xứng đáng có trong cuốn sách riêng của nó, chúng tôi hy vọng phần tổng quan trước đó sẽ cung cấp cho bạn ý tưởng về cách Envoy hoạt động và các khả năng của nó. Tóm lại, người nghe liên kết với các cổng và chấp nhận kết nối từ máy khách.  Người nghe có chuỗi bộ lọc xác định những việc cần làm với các kết nối đến. Ví dụ: bộ lọc HTTP kiểm tra các yêu cầu và ánh xạ chúng tới các cụm.  Mỗi cụm có một hoặc nhiều điểm cuối hơn để nhận và xử lý lưu lượng. Hình 6-19 thể hiện sự trình bày bằng đồ họa của các khái niệm này và cách chúng liên quan với nhau.

![Hình](/img/p197-56.jpg)

*Hình 6-19. Cấu hình Envoy với Trình nghe liên kết với cổng 80. Trình nghe có bộ* *lọc trình quản lý kết nối HTTP tham chiếu cấu hình định tuyến. Cấu hình định tuyến* *khớp các yêu cầu có tiền tố* `/` *và chuyển tiếp yêu cầu đến cụm* `my_service`*, cụm này* *có ba điểm cuối.*

### Lưới dịch vụ trên Kubernetes

Trong phần trước, chúng ta đã thảo luận về cách mặt phẳng dữ liệu của lưới dịch vụ cung cấp kết nối giữa các dịch vụ. Chúng tôi cũng đã nói về Envoy như một proxy mặt phẳng dữ liệu và cách nó hỗ trợ cấu hình động thông qua API xDS.  Để xây dựng lưới dịch vụ trên Kubernetes, chúng ta cần một mặt phẳng điều khiển định cấu hình mặt phẳng dữ liệu của lưới theo những gì đang diễn ra bên trong cụm. Mặt phẳng điều khiển cần hiểu Dịch vụ, Điểm cuối, Nhóm, v.v. Hơn nữa, nó cần hiển thị Tài nguyên tùy chỉnh Kubernetes mà nhà phát triển có thể sử dụng để định cấu hình lưới dịch vụ. Một trong những triển khai lưới dịch vụ phổ biến nhất cho Kubernetes là Istio. Istio triển khai mặt phẳng điều khiển cho lưới dịch vụ dựa trên Envoy.  Mặt phẳng điều khiển được triển khai trong một thành phần gọi là istiod, bản thân thành phần này có ba thành phần phụ chính: Pilot, Citadel và Galley.  Pilot là một máy chủ cấu hình Envoy.  Nó triển khai các API xDS và truyền cấu hình tới các proxy Envoy chạy cùng với các ứng dụng.  Citadel chịu trách nhiệm quản lý chứng chỉ bên trong lưới. Nó tạo ra các chứng chỉ được sử dụng để thiết lập danh tính dịch vụ và TLS lẫn nhau. Cuối cùng, Galley tương tác với các hệ thống bên ngoài như Kubernetes để lấy cấu hình.  Nó trừu tượng hóa nền tảng cơ bản và dịch cấu hình cho các thành phần istiod khác. Hình 6-20 cho thấy sự tương tác giữa các thành phần mặt phẳng điều khiển Istio.

![Hình](/img/p198-57.jpg)

*Hình 6-20. Tương tác mặt phẳng điều khiển Istio.*

Istio cung cấp các khả năng khác ngoài việc định cấu hình mặt phẳng dữ liệu của lưới dịch vụ. Đầu tiên, Istio bao gồm một webhook tuyển sinh đột biến để đưa một chiếc xe phụ Envoy vào Pod. Mỗi Pod tham gia vào lưới đều có một sidecar Envoy xử lý tất cả các kết nối đến và đi. Webhook đột biến cải thiện trải nghiệm của nhà phát triển trên nền tảng, vì các nhà phát triển không phải thêm proxy sidecar theo cách thủ công vào tất cả các bảng kê khai triển khai ứng dụng của họ. Nền tảng này sẽ tự động đưa sidecar vào cả mô hình chọn tham gia và chọn không tham gia.  Như đã nói, việc chỉ đưa sidecar proxy Envoy cùng với khối lượng công việc không có nghĩa là khối lượng công việc sẽ tự động bắt đầu gửi lưu lượng truy cập thông qua Envoy. Do đó, Istio sử dụng init-container để cài đặt các quy tắc iptables nhằm chặn lưu lượng truy cập mạng của Pod và định tuyến nó đến Envoy. Đoạn mã sau (được cắt bớt để ngắn gọn) hiển thị cấu hình init-container của Istio:

```
...
initContainers:
- args:
  - istio-iptables
  - --envoy-port
  - "15001"
  - --inbound-capture-port
  - "15006"
  - --proxy-uid
  - "1337"
  - --istio-inbound-interception-mode
  - REDIRECT
  - --istio-service-cidr
  - '*'
  - --istio-inbound-ports
  - '*'
  - --istio-local-exclude-ports
  - 15090,15021,15020
  image: docker.io/istio/proxyv2:1.6.7
```

```
  imagePullPolicy: Always
  name: istio-init
...
```

Istio cài đặt quy tắc iptables để nắm bắt tất cả lưu lượng truy cập đi và gửi nó đến Envoy tại cổng này.

Istio cài đặt quy tắc iptables để nắm bắt tất cả lưu lượng truy cập gửi đến và gửi đến Envoy tại cổng này.

Danh sách CIDR để chuyển hướng đến Envoy. Trong trường hợp này, chúng tôi đang chuyển hướng tất cả CIDR.

List of để chuyển hướng đến Envoy. Trong trường hợp này, chúng tôi đang chuyển hướng tất cả ports.

Bây giờ chúng ta đã thảo luận về kiến trúc của Istio, hãy cùng thảo luận về một số tính năng lưới dịch vụ thường được sử dụng. Một trong những yêu cầu phổ biến hơn mà chúng tôi gặp phải trong lĩnh vực này là xác thực dịch vụ và mã hóa lưu lượng truy cập từ dịch vụ đến dịch vụ. Tính năng này được bao phủ bởi API kiểm soát truy cập lưu lượng trong SMI. Istio và hầu hết các triển khai lưới dịch vụ đều sử dụng TLS chung để đạt được điều này. Trong trường hợp của Istio, TLS lẫn nhau được bật theo mặc định cho tất cả các dịch vụ đang tham gia vào lưới. Khối lượng công việc sẽ gửi lưu lượng truy cập không được mã hóa đến proxy sidecar. Proxy sidecar nâng cấp kết nối lên mTLS và gửi nó đến proxy sidecar ở đầu bên kia. Theo mặc định, các dịch vụ vẫn có thể nhận lưu lượng truy cập không phải TLS từ các dịch vụ khác ngoài mạng. Nếu bạn muốn thực thi mTLS cho tất cả các tương tác, Istio hỗ trợ chế độ `STRICT` định cấu hình tất cả các dịch vụ trong lưới để chỉ chấp nhận các yêu cầu được mã hóa TLS. Ví dụ: bạn có thể thực thi mTLS nghiêm ngặt ở cấp cụm với cấu hình sau trong Không gian tên `istio-system`:

```
apiVersion: "security.istio.io/v1beta1"
kind: "PeerAuthentication"
metadata:
  name: "default"
  namespace: "istio-system"
spec:
  mtls:
    mode: STRICT
```

Quản lý lưu lượng là một mối quan tâm quan trọng khác được xử lý bởi lưới dịch vụ. Quản lý lưu lượng truy cập được ghi lại trong API phân chia lưu lượng truy cập của SMI, mặc dù các tính năng quản lý lưu lượng của Istio tiên tiến hơn.  Ngoài việc phân chia hoặc dịch chuyển lưu lượng, Istio còn hỗ trợ chèn lỗi, ngắt mạch, phản chiếu, v.v. Khi nói đến việc chuyển đổi lưu lượng truy cập, Istio sử dụng hai Tài nguyên tùy chỉnh riêng biệt để cấu hình: VirtualService và DestinationRule.

- Tài nguyên *VirtualService* tạo các dịch vụ trong lưới và chỉ định cách định tuyến lưu lượng truy cập đến chúng. Nó chỉ định tên máy chủ của dịch vụ và các quy tắc kiểm soát đích đến của các yêu cầu. Ví dụ: VirtualService có thể gửi 90% lưu lượng đến một đích và gửi phần còn lại đến một đích khác.  Khi VirtualService đánh giá các quy tắc và chọn đích, nó sẽ gửi lưu lượng truy cập đến một tập hợp con cụ thể của *DestinationRule*.
- Tài nguyên  *DestinationRule* liệt kê các chương trình phụ trợ “thực” có sẵn cho một Dịch vụ nhất định.  Mỗi phần phụ trợ được ghi lại trong một tập hợp con riêng biệt.  Mỗi tập hợp con có thể có cấu hình định tuyến riêng, chẳng hạn như chính sách cân bằng tải, chế độ TLS lẫn nhau và các chính sách khác.

Ví dụ: hãy xem xét một tình huống trong đó chúng tôi muốn từ từ triển khai phiên bản 2 của một dịch vụ.  Chúng ta có thể sử dụng DestinationRule và VirtualService sau đây để đạt được điều này. DestinationRule tạo ra hai tập hợp con dịch vụ: v1 và v2. VirtualService tham chiếu các tập hợp con này. Nó gửi 90% lưu lượng truy cập đến tập hợp con v1 và 10% lưu lượng truy cập đến tập hợp con v2:

```
apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
  name: flights
spec:
  host: flights
  subsets:
  - name: v1
    labels:
      version: v1
  - name: v2
    labels:
      version: v2
---
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: flights
spec:
  hosts:
  - flights
  http:
  - route:
    - destination:
        host: flights
        subset: v1
      weight: 90
    - destination:
        host: flights
        subset: v2
      weight: 10
```

Khả năng quan sát dịch vụ là một tính năng khác thường được tìm kiếm. Bởi vì có một proxy giữa tất cả các dịch vụ trong mạng nên việc lấy số liệu cấp độ dịch vụ là điều đơn giản.  Các nhà phát triển có được những số liệu này mà không cần phải điều chỉnh ứng dụng của họ.

Các số liệu được hiển thị ở định dạng Prometheus, giúp chúng có sẵn cho nhiều hệ thống giám sát.  Sau đây là số liệu mẫu được proxy sidecar ghi lại (một số nhãn đã bị xóa để cho ngắn gọn).  Số liệu cho thấy đã có 7183 yêu cầu thành công từ dịch vụ đặt vé máy bay đến dịch vụ xử lý thanh toán:

```
istio_requests_total{
  connection_security_policy="mutual_tls",
  destination_service_name="payments",
  destination_service_namespace="payments",
  destination_version="v1",
  request_protocol="http",
  ...
  response_code="200",
  source_app="bookings",
  source_version="v1",
  source_workload="bookings-v1",
  source_workload_namespace="flights"
} 7183
```

Nhìn chung, Istio cung cấp tất cả các tính năng có trong SMI. Tuy nhiên, nó chưa triển khai API SMI (Istio v1.6).  Cộng đồng SMI duy trì một bộ chuyển đổi mà bạn có thể sử dụng để giúp API SMI hoạt động với Istio.  Chúng tôi thảo luận về Istio chủ yếu vì đây là mạng lưới dịch vụ mà chúng tôi thường gặp nhất trong lĩnh vực này. Như đã nói, có các mắt lưới khác có sẵn trong hệ sinh thái Kubernetes, bao gồm Linkerd, Consul Connect, Maesh, v.v. Một trong những điều khác nhau giữa các triển khai này là kiến trúc mặt phẳng dữ liệu mà chúng ta sẽ thảo luận tiếp theo.

### Kiến trúc mặt phẳng dữ liệu

Lưới dịch vụ là đường cao tốc mà các dịch vụ có thể sử dụng để liên lạc với nhau. Để đi vào đường cao tốc này, các dịch vụ sử dụng proxy đóng vai trò là đoạn đường nối. Các lưới dịch vụ tuân theo một trong hai mô hình kiến trúc khi nói đến mặt phẳng dữ liệu: proxy sidecar hoặc proxy nút.

### Proxy phụ

Proxy sidecar là mô hình kiến trúc phổ biến nhất trong số hai mô hình này. Như chúng ta đã thảo luận ở phần trước, Istio tuân theo mô hình này để triển khai mặt phẳng dữ liệu của mình với proxy Envoy.  Linkerd cũng sử dụng cách tiếp cận này. Về bản chất, các lưới dịch vụ tuân theo mẫu này sẽ triển khai proxy bên trong Pod của khối lượng công việc, chạy cùng với dịch vụ. Sau khi được triển khai, proxy sidecar sẽ chặn tất cả các liên lạc vào và ra khỏi dịch vụ, như được mô tả trong Hình 6-21.

![Hình](/img/p202-58.jpg)

*Hình 6-21. Các nhóm tham gia vào lưới có proxy sidecar chặn lưu lượng truy cập* *mạng của Pod.*

Khi so sánh với cách tiếp cận proxy nút, kiến trúc proxy sidecar có thể có tác động lớn hơn đến các dịch vụ khi nâng cấp mặt phẳng dữ liệu.  Việc nâng cấp liên quan đến việc tung ra tất cả các Pod dịch vụ, vì không có cách nào để nâng cấp sidecar mà không tạo lại các Pod.

### Proxy nút

Proxy nút là một kiến trúc mặt phẳng dữ liệu thay thế. Thay vì đưa một proxy sidecar vào mỗi dịch vụ, lưới dịch vụ bao gồm một proxy duy nhất chạy trên mỗi nút. Mỗi proxy nút xử lý lưu lượng cho tất cả các dịch vụ đang chạy trên nút của chúng, như được mô tả trong Hình 6-22. Các lưới dịch vụ tuân theo kiến trúc này bao gồm Consul Connect và Maesh. Phiên bản đầu tiên của Linkerd cũng sử dụng nút proxy, nhưng dự án đã chuyển sang mô hình sidecar trong phiên bản 2.

Khi so sánh với kiến trúc proxy sidecar, cách tiếp cận proxy nút có thể có tác động hiệu suất lớn hơn đến các dịch vụ. Bởi vì proxy được chia sẻ bởi tất cả các dịch vụ trên một nút, các dịch vụ có thể gặp phải các vấn đề ồn ào của hàng xóm và proxy có thể trở thành nút cổ chai mạng.

![Hình](/img/p203-59.jpg)

*Hình 6-22. Mô hình proxy nút bao gồm một proxy lưới dịch vụ duy nhất xử lý lưu* *lượng cho tất cả các dịch vụ trên nút.*

## Áp dụng lưới dịch vụ

Việc áp dụng lưới dịch vụ có vẻ như là một nhiệm vụ khó khăn.  Bạn có nên triển khai nó vào một cụm hiện có không?  Làm cách nào để tránh ảnh hưởng đến khối lượng công việc đang chạy? Làm thế nào bạn có thể chọn lọc các dịch vụ tích hợp để thử nghiệm? Trong phần này, chúng ta sẽ khám phá những cân nhắc khác nhau mà bạn nên thực hiện khi giới thiệu lưới dịch vụ cho nền tảng ứng dụng của mình.

**Ưu tiên một trong các trụ cột** Một trong những điều đầu tiên cần làm là ưu tiên một trong những trụ cột lưới dịch vụ. Làm như vậy sẽ cho phép bạn thu hẹp phạm vi, cả từ góc độ triển khai và thử nghiệm. Tùy thuộc vào yêu cầu của bạn (mà bạn đã thiết lập nếu bạn đang áp dụng lưới dịch vụ, phải không?), chẳng hạn, bạn có thể ưu tiên TLS chung làm trụ cột đầu tiên. Trong trường hợp này, bạn có thể tập trung vào việc triển khai PKI cần thiết để hỗ trợ tính năng này.  Không cần phải lo lắng về việc thiết lập ngăn xếp theo dõi hoặc dành chu kỳ phát triển để kiểm tra việc quản lý và định tuyến lưu lượng truy cập.

Việc tập trung vào một trong các trụ cột cho phép bạn tìm hiểu về lưới, hiểu cách nó hoạt động trong nền tảng của bạn và đạt được kiến thức chuyên môn về vận hành. Khi bạn cảm thấy thoải mái, bạn có thể triển khai các trụ cột bổ sung nếu cần thiết. Về bản chất, bạn sẽ thành công hơn nếu triển khai từng phần thay vì triển khai lớn.

**Triển khai vào cụm mới hoặc cụm hiện có?**

Tùy thuộc vào vòng đời và cấu trúc liên kết nền tảng của bạn, bạn có thể có lựa chọn giữa việc triển khai lưới dịch vụ sang một cụm mới hoặc thêm nó vào cụm hiện có. Khi có thể, hãy ưu tiên đi theo tuyến đường cụm mới. Điều này giúp loại bỏ bất kỳ sự gián đoạn tiềm ẩn đối với các ứng dụng lẽ ra đang chạy trong cụm hiện có.  Nếu cụm của bạn chỉ là tạm thời thì việc triển khai lưới dịch vụ sang cụm mới sẽ là một con đường tự nhiên để đi theo.

Trong trường hợp bạn phải đưa lưới dịch vụ vào cụm hiện có, hãy đảm bảo thực hiện thử nghiệm rộng rãi ở các tầng phát triển và thử nghiệm của bạn. Quan trọng hơn, cung cấp một cửa sổ giới thiệu cho phép các nhóm phát triển thử nghiệm và kiểm tra các dịch vụ của họ bằng lưới trước khi triển khai nó sang các cấp độ dàn dựng và sản xuất. Cuối cùng, cung cấp một cơ chế cho phép các ứng dụng chọn tham gia vào lưới. Cách phổ biến để kích hoạt cơ chế chọn tham gia là cung cấp chú thích Pod.  Ví dụ: Istio cung cấp chú thích (`sidecar.istio.io/inject`) để xác định xem nền tảng có nên đưa proxy sidecar vào khối lượng công việc hay không, chú thích này có thể thấy trong đoạn mã sau:

```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx
spec:
  template:
    metadata:
      annotations:
        sidecar.istio.io/inject: "true"
    spec:
      containers:
      - name: nginx
        image: nginx
```

**Xử lý nâng cấp** Khi cung cấp lưới dịch vụ như một phần của nền tảng, bạn phải có sẵn chiến lược nâng cấp vững chắc. Hãy nhớ rằng mặt phẳng dữ liệu của lưới dịch vụ nằm trong đường dẫn quan trọng kết nối các dịch vụ của bạn, bao gồm cả biên của cụm của bạn (bất kể bạn đang sử dụng cổng Ingress của lưới hay bộ điều khiển Ingress khác). Điều gì xảy ra khi có CVE ảnh hưởng đến proxy của lưới?  Bạn sẽ xử lý việc nâng cấp như thế nào một cách hiệu quả? Không áp dụng lưới dịch vụ mà không hiểu những mối quan tâm này và có chiến lược nâng cấp được thiết lập tốt.

Chiến lược nâng cấp phải tính đến cả mặt phẳng điều khiển và mặt phẳng dữ liệu. Việc nâng cấp mặt phẳng điều khiển mang lại ít rủi ro hơn vì mặt phẳng dữ liệu của lưới sẽ tiếp tục hoạt động mà không cần có mặt phẳng điều khiển.  Như đã nói, đừng giảm giá việc nâng cấp máy bay điều khiển.  Bạn nên hiểu tính tương thích phiên bản giữa mặt phẳng điều khiển và mặt phẳng dữ liệu.  Nếu có thể, hãy làm theo mô hình nâng cấp canary, theo khuyến nghị của dự án Istio.  Ngoài ra, hãy đảm bảo xem xét mọi thay đổi về Định nghĩa tài nguyên tùy chỉnh (CRD) của lưới dịch vụ và liệu chúng có ảnh hưởng đến dịch vụ của bạn hay không.

Việc nâng cấp mặt phẳng dữ liệu có liên quan nhiều hơn, dựa trên số lượng proxy đang chạy trên nền tảng và thực tế là proxy đang xử lý lưu lượng dịch vụ. Khi proxy chạy như một sidecar, toàn bộ Pod phải được tạo lại để nâng cấp proxy vì Kubernetes không hỗ trợ nâng cấp tại chỗ các container.  Việc bạn thực hiện nâng cấp mặt phẳng dữ liệu đầy đủ hay triển khai chậm proxy mặt phẳng dữ liệu mới tùy thuộc vào lý do đằng sau việc nâng cấp. Một mặt, nếu bạn đang nâng cấp mặt phẳng dữ liệu để xử lý lỗ hổng trong proxy, bạn phải tạo lại từng Pod tham gia vào lưới để giải quyết lỗ hổng. Như bạn có thể tưởng tượng, điều này có thể gây gián đoạn cho một số ứng dụng. Mặt khác, nếu bạn đang nâng cấp để tận dụng các tính năng mới hoặc sửa lỗi, bạn có thể cho phép triển khai phiên bản proxy mới khi các Pod được tạo hoặc di chuyển trong cụm.  Việc nâng cấp chậm hơn, ít gián đoạn hơn này dẫn đến việc mở rộng phiên bản của proxy, điều này có thể được chấp nhận miễn là lưới dịch vụ hỗ trợ nó. Bất kể lý do bạn nâng cấp là gì, hãy luôn sử dụng các cấp độ phát triển và thử nghiệm của bạn để thực hành và xác thực các nâng cấp lưới dịch vụ.

Một điều khác cần lưu ý là các mắt lưới thường có một tập hợp hẹp các phiên bản Kubernetes mà chúng có thể hỗ trợ. Việc nâng cấp Kubernetes ảnh hưởng đến lưới dịch vụ của bạn như thế nào? Việc tận dụng lưới dịch vụ có cản trở khả năng nâng cấp Kubernetes của bạn ngay khi phiên bản mới được phát hành không?  Vì API Kubernetes tương đối ổn định nên điều này sẽ không xảy ra. Tuy nhiên, điều đó là có thể và cần lưu ý điều gì đó.

### Chi phí tài nguyên

Một trong những sự đánh đổi chính của việc sử dụng lưới dịch vụ là chi phí tài nguyên mà nó mang theo, đặc biệt là trong kiến trúc sidecar.  Như chúng ta đã thảo luận, lưới dịch vụ sẽ đưa proxy vào từng Pod trong cụm. Để hoàn thành công việc của mình, proxy tiêu thụ tài nguyên (CPU và bộ nhớ) mà lẽ ra các dịch vụ khác sẽ có. Khi áp dụng lưới dịch vụ, bạn phải hiểu chi phí này và liệu sự đánh đổi có xứng đáng hay không.  Nếu bạn đang chạy cụm trong trung tâm dữ liệu thì chi phí có thể chấp nhận được.  Tuy nhiên, chi phí chung có thể khiến bạn không thể sử dụng lưới dịch vụ trong các triển khai biên nơi có hạn chế về tài nguyên chặt chẽ hơn.

Có lẽ quan trọng hơn, lưới dịch vụ tạo ra độ trễ giữa các dịch vụ do các cuộc gọi dịch vụ đang truyền qua proxy trên cả dịch vụ nguồn và dịch vụ đích. Mặc dù các proxy được sử dụng trong lưới dịch vụ thường có hiệu suất cao nhưng điều quan trọng là phải hiểu chi phí về độ trễ mà chúng mang lại và liệu ứng dụng của bạn có thể hoạt động với mức chi phí đó hay không.

Khi đánh giá lưới dịch vụ, hãy dành thời gian điều tra chi phí tài nguyên của nó. Thậm chí tốt hơn nữa, hãy chạy thử nghiệm hiệu suất với các dịch vụ của bạn để hiểu cách hoạt động của lưới khi chịu tải.

**Cơ quan cấp chứng chỉ cho TLS chung** Các tính năng nhận dạng của lưới dịch vụ thường dựa trên chứng chỉ X.509. Proxy trong mạng sử dụng các chứng chỉ này để thiết lập kết nối TLS (mTLS) lẫn nhau giữa các dịch vụ.

Trước khi có thể tận dụng các tính năng mTLS của lưới dịch vụ, bạn phải thiết lập chiến lược quản lý chứng chỉ. Mặc dù lưới thường chịu trách nhiệm tạo ra các chứng chỉ dịch vụ nhưng việc xác định Cơ quan cấp chứng chỉ (CA) là tùy thuộc vào bạn. Trong hầu hết các trường hợp, lưới dịch vụ sử dụng chứng chỉ tự ký làm CA. Tuy nhiên, các lưới dịch vụ hoàn thiện cho phép bạn mang theo CA của riêng mình nếu cần. Bởi vì lưới dịch vụ xử lý các giao tiếp giữa các dịch vụ với nhau nên việc sử dụng CA tự ký là đủ. CA về cơ bản là một chi tiết triển khai không thể nhìn thấy đối với ứng dụng của bạn và ứng dụng khách của chúng. Như đã nói, các nhóm bảo mật có thể không chấp thuận việc sử dụng CA tự ký. Khi áp dụng lưới dịch vụ, hãy đảm bảo đưa nhóm bảo mật của bạn tham gia cuộc trò chuyện.

Nếu việc sử dụng CA tự ký cho mTLS là không khả thi, bạn sẽ phải cung cấp chứng chỉ CA và khóa mà lưới dịch vụ có thể sử dụng để tạo chứng chỉ. Ngoài ra, bạn có thể tích hợp với CA bên ngoài, chẳng hạn như Vault, khi có sẵn tiện ích tích hợp.

### Mạng dịch vụ đa cụm

Một số lưới dịch vụ cung cấp khả năng đa cụm mà bạn có thể sử dụng để mở rộng lưới trên nhiều cụm Kubernetes. Mục tiêu của những khả năng này là kết nối các dịch vụ chạy trong các cụm khác nhau thông qua một kênh an toàn minh bạch đối với ứng dụng. Lưới đa cụm làm tăng độ phức tạp của nền tảng của bạn. Chúng có thể có cả tác động về hiệu suất và miền lỗi mà các nhà phát triển có thể phải biết.  Trong mọi trường hợp, mặc dù việc tạo lưới nhiều cụm có vẻ hấp dẫn nhưng bạn nên tránh chúng cho đến khi bạn có được kiến thức vận hành để chạy lưới dịch vụ thành công trong một cụm duy nhất.

## Tóm tắt

Định tuyến dịch vụ là mối quan tâm quan trọng khi xây dựng nền tảng ứng dụng trên Kubernetes.  Các dịch vụ cung cấp khả năng định tuyến và cân bằng tải lớp 3/4 cho các ứng dụng.  Chúng cho phép các ứng dụng giao tiếp với các dịch vụ khác trong cụm mà không phải lo lắng về việc thay đổi IP Pod hoặc lỗi nút cụm.  Hơn nữa, các nhà phát triển có thể sử dụng Dịch vụ NodePort và LoadBalancer để hiển thị các ứng dụng của họ cho các máy khách bên ngoài cụm.

Ingress được xây dựng dựa trên Dịch vụ để cung cấp khả năng định tuyến phong phú hơn.  Nhà phát triển có thể sử dụng API Ingress để định tuyến lưu lượng truy cập theo mối quan tâm ở cấp ứng dụng, chẳng hạn như tiêu đề `Host` của yêu cầu hoặc đường dẫn mà khách hàng đang cố gắng tiếp cận.  API Ingress được đáp ứng bởi bộ điều khiển Ingress mà bạn phải triển khai trước khi sử dụng

Tài nguyên xâm nhập.  Sau khi cài đặt, bộ điều khiển Ingress xử lý các yêu cầu đến và định tuyến chúng theo cấu hình Ingress được xác định trong API.

Nếu bạn có một danh mục lớn các ứng dụng dựa trên vi dịch vụ, nhà phát triển của bạn có thể được hưởng lợi từ các khả năng của lưới dịch vụ. Khi sử dụng lưới dịch vụ, các dịch vụ sẽ giao tiếp với nhau thông qua proxy để tăng cường tương tác. Lưới dịch vụ có thể cung cấp nhiều tính năng khác nhau, bao gồm quản lý lưu lượng, TLS lẫn nhau, kiểm soát truy cập, thu thập số liệu dịch vụ tự động, v.v. Giống như các giao diện khác trong hệ sinh thái Kubernetes, Giao diện lưới dịch vụ (SMI) nhằm mục đích cho phép người vận hành nền tảng sử dụng lưới dịch vụ mà không cần ràng buộc với các triển khai cụ thể.  Tuy nhiên, trước khi áp dụng lưới dịch vụ, hãy đảm bảo rằng bạn có chuyên môn vận hành trong nhóm của mình để vận hành một hệ thống phân tán bổ sung trên Kubernetes.

